import { validateCandidateData } from '../../application/validator';
import { addCandidate } from '../../application/services/candidateService';
import { prismaMock } from '../helpers/prismaMock';

/**
 * Payload equivalente al JSON que envía AddCandidateForm tras formatear
 * las fechas con toISOString().slice(0, 10) y normalizar el CV.
 */
const formPayloadFromWeb = {
  firstName: 'Albert',
  lastName: 'Saelices',
  email: 'albert.saelices@gmail.com',
  phone: '656874937',
  address: 'Calle Sant Dalmir 2, 5ºB. Barcelona',
  educations: [
    {
      institution: 'UC3M',
      title: 'Computer Science',
      startDate: '2006-12-31',
      endDate: '2010-12-26',
    },
  ],
  workExperiences: [
    {
      company: 'Coca Cola',
      position: 'SWE',
      description: '',
      startDate: '2011-01-13',
      endDate: '2013-01-17',
    },
  ],
  cv: {
    filePath: 'uploads/1715760936750-cv.pdf',
    fileType: 'application/pdf',
  },
};

describe('Insertar candidato en base de datos', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Familia 1: Recepción de datos del formulario', () => {
    it('acepta el payload JSON enviado por el formulario web', () => {
      expect(() => validateCandidateData(formPayloadFromWeb)).not.toThrow();
    });

    it('rechaza datos del formulario con email inválido antes de persistir', () => {
      const invalidFormData = {
        ...formPayloadFromWeb,
        email: 'correo-sin-formato',
      };

      expect(() => validateCandidateData(invalidFormData)).toThrow(
        'Invalid email'
      );
    });

    it('rechaza datos del formulario con teléfono inválido', () => {
      const invalidFormData = {
        ...formPayloadFromWeb,
        phone: '123456789',
      };

      expect(() => validateCandidateData(invalidFormData)).toThrow(
        'Invalid phone'
      );
    });

    it('addCandidate no persiste si la recepción/validación falla', async () => {
      const invalidFormData = {
        ...formPayloadFromWeb,
        firstName: '',
      };

      await expect(addCandidate(invalidFormData)).rejects.toThrow();
      expect(prismaMock.candidate.create).not.toHaveBeenCalled();
    });
  });

  describe('Familia 2: Guardado en base de datos', () => {
    const persistedCandidate = {
      id: 1,
      firstName: formPayloadFromWeb.firstName,
      lastName: formPayloadFromWeb.lastName,
      email: formPayloadFromWeb.email,
      phone: formPayloadFromWeb.phone,
      address: formPayloadFromWeb.address,
    };

    beforeEach(() => {
      prismaMock.candidate.create.mockResolvedValue(persistedCandidate);
      prismaMock.education.create.mockResolvedValue({ id: 10 });
      prismaMock.workExperience.create.mockResolvedValue({ id: 20 });
      prismaMock.resume.create.mockResolvedValue({
        id: 30,
        candidateId: 1,
        filePath: formPayloadFromWeb.cv.filePath,
        fileType: formPayloadFromWeb.cv.fileType,
        uploadDate: new Date(),
      });
    });

    it('persiste el candidato en la tabla Candidate vía Prisma', async () => {
      const result = await addCandidate(formPayloadFromWeb);

      expect(prismaMock.candidate.create).toHaveBeenCalledWith({
        data: {
          firstName: 'Albert',
          lastName: 'Saelices',
          email: 'albert.saelices@gmail.com',
          phone: '656874937',
          address: 'Calle Sant Dalmir 2, 5ºB. Barcelona',
        },
      });
      expect(result).toEqual(persistedCandidate);
    });

    it('persiste educaciones, experiencias laborales y CV asociados al candidato', async () => {
      await addCandidate(formPayloadFromWeb);

      expect(prismaMock.education.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          institution: 'UC3M',
          title: 'Computer Science',
          candidateId: 1,
        }),
      });

      expect(prismaMock.workExperience.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          company: 'Coca Cola',
          position: 'SWE',
          candidateId: 1,
        }),
      });

      expect(prismaMock.resume.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          candidateId: 1,
          filePath: 'uploads/1715760936750-cv.pdf',
          fileType: 'application/pdf',
        }),
      });
    });

    it('lanza error cuando el email ya existe en base de datos (P2002)', async () => {
      prismaMock.candidate.create.mockRejectedValue({ code: 'P2002' });

      await expect(addCandidate(formPayloadFromWeb)).rejects.toThrow(
        'The email already exists in the database'
      );
    });
  });
});
