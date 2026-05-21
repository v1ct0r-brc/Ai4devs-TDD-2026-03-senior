import { prismaMock } from '../../helpers/prismaMock';
import { WorkExperience } from '../../../domain/models/WorkExperience';

describe('WorkExperience', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('convierte las fechas de string a Date', () => {
    const experience = new WorkExperience({
      company: 'Coca Cola',
      position: 'SWE',
      description: 'Backend dev',
      startDate: '2011-01-13',
      endDate: '2013-01-17',
    });

    expect(experience.company).toBe('Coca Cola');
    expect(experience.position).toBe('SWE');
    expect(experience.description).toBe('Backend dev');
    expect(experience.startDate).toEqual(new Date('2011-01-13'));
    expect(experience.endDate).toEqual(new Date('2013-01-17'));
  });

  it('crea un registro nuevo en la base de datos', async () => {
    const created = { id: 7, company: 'Coca Cola', position: 'SWE' };
    prismaMock.workExperience.create.mockResolvedValue(created);

    const experience = new WorkExperience({
      company: 'Coca Cola',
      position: 'SWE',
      startDate: '2011-01-13',
      candidateId: 42,
    });

    const result = await experience.save();

    expect(prismaMock.workExperience.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        company: 'Coca Cola',
        position: 'SWE',
        candidateId: 42,
      }),
    });
    expect(result).toEqual(created);
  });
});
