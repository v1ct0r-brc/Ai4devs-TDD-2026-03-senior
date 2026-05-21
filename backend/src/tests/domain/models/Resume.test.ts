import { prismaMock } from '../../helpers/prismaMock';
import { Resume } from '../../../domain/models/Resume';

describe('Resume', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('asigna filePath y fileType del payload', () => {
    const resume = new Resume({
      filePath: 'uploads/cv.pdf',
      fileType: 'application/pdf',
    });

    expect(resume.filePath).toBe('uploads/cv.pdf');
    expect(resume.fileType).toBe('application/pdf');
    expect(resume.uploadDate).toBeInstanceOf(Date);
  });

  it('crea un currículum en la base de datos', async () => {
    const created = {
      id: 1,
      candidateId: 42,
      filePath: 'uploads/cv.pdf',
      fileType: 'application/pdf',
      uploadDate: new Date(),
    };
    prismaMock.resume.create.mockResolvedValue(created);

    const resume = new Resume({
      filePath: 'uploads/cv.pdf',
      fileType: 'application/pdf',
      candidateId: 42,
    });

    const result = await resume.save();

    expect(prismaMock.resume.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        candidateId: 42,
        filePath: 'uploads/cv.pdf',
        fileType: 'application/pdf',
      }),
    });
    expect(result).toBeInstanceOf(Resume);
    expect(result.filePath).toBe('uploads/cv.pdf');
  });

  it('no permite actualizar un currículum existente', async () => {
    const resume = new Resume({
      id: 1,
      filePath: 'uploads/cv.pdf',
      fileType: 'application/pdf',
      candidateId: 42,
    });

    await expect(resume.save()).rejects.toThrow(
      'No se permite la actualización de un currículum existente.'
    );
    expect(prismaMock.resume.create).not.toHaveBeenCalled();
  });
});
