import { prismaMock } from '../../helpers/prismaMock';
import { Education } from '../../../domain/models/Education';

describe('Education', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('convierte las fechas de string a Date', () => {
    const education = new Education({
      institution: 'UC3M',
      title: 'Computer Science',
      startDate: '2006-12-31',
      endDate: '2010-12-26',
    });

    expect(education.institution).toBe('UC3M');
    expect(education.title).toBe('Computer Science');
    expect(education.startDate).toEqual(new Date('2006-12-31'));
    expect(education.endDate).toEqual(new Date('2010-12-26'));
  });

  it('permite endDate indefinido', () => {
    const education = new Education({
      institution: 'UC3M',
      title: 'Computer Science',
      startDate: '2006-12-31',
    });

    expect(education.endDate).toBeUndefined();
  });

  it('crea un registro nuevo en la base de datos', async () => {
    const created = { id: 10, institution: 'UC3M', title: 'CS' };
    prismaMock.education.create.mockResolvedValue(created);

    const education = new Education({
      institution: 'UC3M',
      title: 'Computer Science',
      startDate: '2006-12-31',
      candidateId: 42,
    });

    const result = await education.save();

    expect(prismaMock.education.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        institution: 'UC3M',
        title: 'Computer Science',
        candidateId: 42,
      }),
    });
    expect(result).toEqual(created);
  });

  it('actualiza un registro existente cuando tiene id', async () => {
    const updated = { id: 3, institution: 'MIT', title: 'Engineering' };
    prismaMock.education.update.mockResolvedValue(updated);

    const education = new Education({
      id: 3,
      institution: 'MIT',
      title: 'Engineering',
      startDate: '2010-01-01',
    });

    const result = await education.save();

    expect(prismaMock.education.update).toHaveBeenCalledWith({
      where: { id: 3 },
      data: expect.objectContaining({
        institution: 'MIT',
        title: 'Engineering',
      }),
    });
    expect(result).toEqual(updated);
  });
});
