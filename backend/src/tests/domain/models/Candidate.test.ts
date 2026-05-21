import { prismaMock } from '../../helpers/prismaMock';
import { Candidate } from '../../../domain/models/Candidate';

describe('Candidate', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('constructor', () => {
    it('asigna los campos del payload', () => {
      const data = {
        firstName: 'Albert',
        lastName: 'Saelices',
        email: 'albert@example.com',
        phone: '612345678',
        address: 'Barcelona',
      };

      const candidate = new Candidate(data);

      expect(candidate.firstName).toBe('Albert');
      expect(candidate.lastName).toBe('Saelices');
      expect(candidate.email).toBe('albert@example.com');
      expect(candidate.phone).toBe('612345678');
      expect(candidate.address).toBe('Barcelona');
      expect(candidate.education).toEqual([]);
      expect(candidate.workExperience).toEqual([]);
      expect(candidate.resumes).toEqual([]);
    });
  });

  describe('save', () => {
    it('crea un candidato nuevo en la base de datos', async () => {
      const created = {
        id: 1,
        firstName: 'María',
        lastName: 'García',
        email: 'maria@example.com',
      };
      prismaMock.candidate.create.mockResolvedValue(created);

      const candidate = new Candidate({
        firstName: 'María',
        lastName: 'García',
        email: 'maria@example.com',
      });

      const result = await candidate.save();

      expect(prismaMock.candidate.create).toHaveBeenCalledWith({
        data: {
          firstName: 'María',
          lastName: 'García',
          email: 'maria@example.com',
        },
      });
      expect(result).toEqual(created);
    });

    it('actualiza un candidato existente cuando tiene id', async () => {
      const updated = { id: 5, firstName: 'Updated', lastName: 'Name', email: 'u@example.com' };
      prismaMock.candidate.update.mockResolvedValue(updated);

      const candidate = new Candidate({
        id: 5,
        firstName: 'Updated',
        lastName: 'Name',
        email: 'u@example.com',
      });

      const result = await candidate.save();

      expect(prismaMock.candidate.update).toHaveBeenCalledWith({
        where: { id: 5 },
        data: {
          firstName: 'Updated',
          lastName: 'Name',
          email: 'u@example.com',
        },
      });
      expect(result).toEqual(updated);
    });

    it('lanza error si el candidato a actualizar no existe (P2025)', async () => {
      prismaMock.candidate.update.mockRejectedValue({ code: 'P2025' });

      const candidate = new Candidate({
        id: 999,
        firstName: 'Test',
        lastName: 'User',
        email: 'test@example.com',
      });

      await expect(candidate.save()).rejects.toThrow(
        'No se pudo encontrar el registro del candidato'
      );
    });
  });

  describe('findOne', () => {
    it('devuelve null si el candidato no existe', async () => {
      prismaMock.candidate.findUnique.mockResolvedValue(null);

      const result = await Candidate.findOne(999);

      expect(result).toBeNull();
      expect(prismaMock.candidate.findUnique).toHaveBeenCalledWith({
        where: { id: 999 },
      });
    });

    it('devuelve una instancia de Candidate si existe', async () => {
      const row = {
        id: 1,
        firstName: 'Albert',
        lastName: 'Saelices',
        email: 'albert@example.com',
      };
      prismaMock.candidate.findUnique.mockResolvedValue(row);

      const result = await Candidate.findOne(1);

      expect(result).toBeInstanceOf(Candidate);
      expect(result?.firstName).toBe('Albert');
    });
  });
});
