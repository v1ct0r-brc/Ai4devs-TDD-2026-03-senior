import { validateCandidateData } from '../../../application/validator';
import { Candidate } from '../../../domain/models/Candidate';
import { Education } from '../../../domain/models/Education';
import { WorkExperience } from '../../../domain/models/WorkExperience';
import { Resume } from '../../../domain/models/Resume';
import { addCandidate } from '../../../application/services/candidateService';

jest.mock('../../../application/validator');
jest.mock('../../../domain/models/Candidate');
jest.mock('../../../domain/models/Education');
jest.mock('../../../domain/models/WorkExperience');
jest.mock('../../../domain/models/Resume');

const mockValidate = validateCandidateData as jest.MockedFunction<
  typeof validateCandidateData
>;

const validPayload = {
  firstName: 'Albert',
  lastName: 'Saelices',
  email: 'albert.saelices@gmail.com',
  phone: '656874937',
};

const savedCandidate = { id: 42, ...validPayload };

function mockCandidateInstance() {
  const instance = {
    save: jest.fn().mockResolvedValue(savedCandidate),
    education: [] as Education[],
    workExperience: [] as WorkExperience[],
    resumes: [] as Resume[],
  };
  (Candidate as jest.MockedClass<typeof Candidate>).mockImplementation(
    () => instance as unknown as Candidate
  );
  return instance;
}

function mockEducationInstance() {
  const save = jest.fn().mockResolvedValue({ id: 1 });
  (Education as jest.MockedClass<typeof Education>).mockImplementation(
    () =>
      ({
        save,
        candidateId: undefined,
      }) as unknown as Education
  );
  return { save };
}

function mockWorkExperienceInstance() {
  const save = jest.fn().mockResolvedValue({ id: 1 });
  (WorkExperience as jest.MockedClass<typeof WorkExperience>).mockImplementation(
    () =>
      ({
        save,
        candidateId: undefined,
      }) as unknown as WorkExperience
  );
  return { save };
}

function mockResumeInstance() {
  const save = jest.fn().mockResolvedValue({ id: 1 });
  (Resume as jest.MockedClass<typeof Resume>).mockImplementation(
    () =>
      ({
        save,
        candidateId: undefined,
      }) as unknown as Resume
  );
  return { save };
}

describe('addCandidate', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockValidate.mockImplementation(() => undefined);
    mockCandidateInstance();
    mockEducationInstance();
    mockWorkExperienceInstance();
    mockResumeInstance();
  });

  it('valida los datos antes de persistir', async () => {
    await addCandidate(validPayload);

    expect(mockValidate).toHaveBeenCalledWith(validPayload);
  });

  it('propaga error cuando la validación falla', async () => {
    mockValidate.mockImplementation(() => {
      throw new Error('Invalid email');
    });

    await expect(addCandidate(validPayload)).rejects.toThrow();
    expect(Candidate).not.toHaveBeenCalled();
  });

  it('guarda el candidato y devuelve el registro creado', async () => {
    const instance = mockCandidateInstance();

    const result = await addCandidate(validPayload);

    expect(instance.save).toHaveBeenCalled();
    expect(result).toEqual(savedCandidate);
  });

  it('guarda educaciones asociadas al candidato', async () => {
    const educationSave = mockEducationInstance().save;
    const payload = {
      ...validPayload,
      educations: [
        {
          institution: 'UC3M',
          title: 'Computer Science',
          startDate: '2006-12-31',
          endDate: '2010-12-26',
        },
      ],
    };

    await addCandidate(payload);

    expect(Education).toHaveBeenCalledWith(payload.educations[0]);
    expect(educationSave).toHaveBeenCalled();
  });

  it('guarda experiencias laborales asociadas al candidato', async () => {
    const experienceSave = mockWorkExperienceInstance().save;
    const payload = {
      ...validPayload,
      workExperiences: [
        {
          company: 'Coca Cola',
          position: 'SWE',
          description: '',
          startDate: '2011-01-13',
          endDate: '2013-01-17',
        },
      ],
    };

    await addCandidate(payload);

    expect(WorkExperience).toHaveBeenCalledWith(payload.workExperiences[0]);
    expect(experienceSave).toHaveBeenCalled();
  });

  it('guarda el CV cuando se proporciona', async () => {
    const resumeSave = mockResumeInstance().save;
    const payload = {
      ...validPayload,
      cv: {
        filePath: 'uploads/cv.pdf',
        fileType: 'application/pdf',
      },
    };

    await addCandidate(payload);

    expect(Resume).toHaveBeenCalledWith(payload.cv);
    expect(resumeSave).toHaveBeenCalled();
  });

  it('no guarda CV cuando el objeto está vacío', async () => {
    await addCandidate({ ...validPayload, cv: {} });

    expect(Resume).not.toHaveBeenCalled();
  });

  it('lanza error cuando el email ya existe (P2002)', async () => {
    const instance = mockCandidateInstance();
    instance.save.mockRejectedValue({ code: 'P2002' });

    await expect(addCandidate(validPayload)).rejects.toThrow(
      'The email already exists in the database'
    );
  });

  it('relanza errores distintos a P2002', async () => {
    const instance = mockCandidateInstance();
    const dbError = new Error('Database unavailable');
    instance.save.mockRejectedValue(dbError);

    await expect(addCandidate(validPayload)).rejects.toThrow(
      'Database unavailable'
    );
  });
});
