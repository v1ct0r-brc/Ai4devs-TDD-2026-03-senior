import { validateCandidateData } from '../../application/validator';

const validCandidate = {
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

const minimalValidCandidate = {
  firstName: 'María',
  lastName: 'García',
  email: 'maria.garcia@example.com',
};

describe('validateCandidateData', () => {
  describe('candidato válido', () => {
    it('acepta el payload mínimo con nombre, apellido y email', () => {
      expect(() => validateCandidateData(minimalValidCandidate)).not.toThrow();
    });

    it('acepta el payload completo del README', () => {
      expect(() => validateCandidateData(validCandidate)).not.toThrow();
    });

    it('acepta teléfono vacío u omitido', () => {
      expect(() =>
        validateCandidateData({ ...minimalValidCandidate, phone: '' })
      ).not.toThrow();
      expect(() =>
        validateCandidateData({ ...minimalValidCandidate, phone: undefined })
      ).not.toThrow();
    });

    it('acepta dirección vacía u omitida', () => {
      expect(() =>
        validateCandidateData({ ...minimalValidCandidate, address: '' })
      ).not.toThrow();
    });
  });

  describe('nombre y apellido', () => {
    it.each([
      ['firstName', ''],
      ['firstName', 'A'],
      ['firstName', 'a'.repeat(101)],
      ['firstName', 'John123'],
      ['firstName', 'María-López'],
      ['lastName', ''],
      ['lastName', 'B'],
      ['lastName', 'b'.repeat(101)],
      ['lastName', '123Apellido'],
    ])('rechaza %s inválido: "%s"', (field, value) => {
      const data = { ...minimalValidCandidate, [field]: value };
      expect(() => validateCandidateData(data)).toThrow('Invalid name');
    });

    it('acepta nombres con acentos y espacios', () => {
      const data = {
        firstName: 'José María',
        lastName: 'Nuñez',
        email: 'jose@example.com',
      };
      expect(() => validateCandidateData(data)).not.toThrow();
    });
  });

  describe('email', () => {
    it.each(['', 'not-an-email', 'user@', '@domain.com', 'user@domain'])(
      'rechaza email inválido: "%s"',
      (email) => {
        const data = { ...minimalValidCandidate, email };
        expect(() => validateCandidateData(data)).toThrow('Invalid email');
      }
    );
  });

  describe('teléfono', () => {
    it.each(['123456789', '512345678', '61234567', '8123456789'])(
      'rechaza teléfono inválido: "%s"',
      (phone) => {
        const data = { ...minimalValidCandidate, phone };
        expect(() => validateCandidateData(data)).toThrow('Invalid phone');
      }
    );

    it.each(['612345678', '712345678', '912345678'])(
      'acepta teléfono español válido: "%s"',
      (phone) => {
        const data = { ...minimalValidCandidate, phone };
        expect(() => validateCandidateData(data)).not.toThrow();
      }
    );
  });

  describe('dirección', () => {
    it('rechaza dirección mayor de 100 caracteres', () => {
      const data = {
        ...minimalValidCandidate,
        address: 'x'.repeat(101),
      };
      expect(() => validateCandidateData(data)).toThrow('Invalid address');
    });
  });

  describe('educación', () => {
    const baseEducation = {
      institution: 'UC3M',
      title: 'Computer Science',
      startDate: '2006-12-31',
      endDate: '2010-12-26',
    };

    it('rechaza institución vacía', () => {
      const data = {
        ...minimalValidCandidate,
        educations: [{ ...baseEducation, institution: '' }],
      };
      expect(() => validateCandidateData(data)).toThrow('Invalid institution');
    });

    it('rechaza institución mayor de 100 caracteres', () => {
      const data = {
        ...minimalValidCandidate,
        educations: [{ ...baseEducation, institution: 'x'.repeat(101) }],
      };
      expect(() => validateCandidateData(data)).toThrow('Invalid institution');
    });

    it('rechaza título vacío', () => {
      const data = {
        ...minimalValidCandidate,
        educations: [{ ...baseEducation, title: '' }],
      };
      expect(() => validateCandidateData(data)).toThrow('Invalid title');
    });

    it('rechaza fecha de inicio inválida', () => {
      const data = {
        ...minimalValidCandidate,
        educations: [{ ...baseEducation, startDate: '31-12-2006' }],
      };
      expect(() => validateCandidateData(data)).toThrow('Invalid date');
    });

    it('rechaza fecha de fin inválida', () => {
      const data = {
        ...minimalValidCandidate,
        educations: [{ ...baseEducation, endDate: '2010/12/26' }],
      };
      expect(() => validateCandidateData(data)).toThrow('Invalid end date');
    });

    it('acepta educación sin fecha de fin', () => {
      const data = {
        ...minimalValidCandidate,
        educations: [{ ...baseEducation, endDate: undefined }],
      };
      expect(() => validateCandidateData(data)).not.toThrow();
    });
  });

  describe('experiencia laboral', () => {
    const baseExperience = {
      company: 'Coca Cola',
      position: 'SWE',
      description: '',
      startDate: '2011-01-13',
      endDate: '2013-01-17',
    };

    it('rechaza empresa vacía', () => {
      const data = {
        ...minimalValidCandidate,
        workExperiences: [{ ...baseExperience, company: '' }],
      };
      expect(() => validateCandidateData(data)).toThrow('Invalid company');
    });

    it('rechaza puesto vacío', () => {
      const data = {
        ...minimalValidCandidate,
        workExperiences: [{ ...baseExperience, position: '' }],
      };
      expect(() => validateCandidateData(data)).toThrow('Invalid position');
    });

    it('rechaza descripción mayor de 200 caracteres', () => {
      const data = {
        ...minimalValidCandidate,
        workExperiences: [
          { ...baseExperience, description: 'x'.repeat(201) },
        ],
      };
      expect(() => validateCandidateData(data)).toThrow('Invalid description');
    });

    it('rechaza fecha de inicio inválida', () => {
      const data = {
        ...minimalValidCandidate,
        workExperiences: [{ ...baseExperience, startDate: 'invalid' }],
      };
      expect(() => validateCandidateData(data)).toThrow('Invalid date');
    });
  });

  describe('CV', () => {
    it('rechaza CV sin filePath', () => {
      const data = {
        ...minimalValidCandidate,
        cv: { fileType: 'application/pdf' },
      };
      expect(() => validateCandidateData(data)).toThrow('Invalid CV data');
    });

    it('rechaza CV sin fileType', () => {
      const data = {
        ...minimalValidCandidate,
        cv: { filePath: 'uploads/cv.pdf' },
      };
      expect(() => validateCandidateData(data)).toThrow('Invalid CV data');
    });

    it('no valida CV cuando el objeto está vacío', () => {
      const data = { ...minimalValidCandidate, cv: {} };
      expect(() => validateCandidateData(data)).not.toThrow();
    });
  });

  describe('edición con id', () => {
    it('omite validación cuando se proporciona id', () => {
      const data = {
        id: 1,
        firstName: '',
        lastName: '',
        email: 'invalid',
        phone: '000',
      };
      expect(() => validateCandidateData(data)).not.toThrow();
    });
  });
});
