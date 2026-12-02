import { PrismaService } from '../prisma/prisma.service';
import { MatchingService } from './matching.service';

describe('MatchingService', () => {
  const resume = { id: 'resume', isActive: true, experiences: [], educations: [] };
  const vacancy = {
    id: 'vacancy',
    isActive: true,
    requirements: [
      { id: 'skill', category: 'hardSkill', name: 'React', minimumLevel: 2, importance: 4, isRequired: true },
    ],
  };

  function setup(skills: Array<{ name: string; level: number }>, isActive = true) {
    const upsert = jest.fn().mockResolvedValue({ id: 'match' });
    const updateMany = jest.fn().mockResolvedValue({ count: 1 });
    const prisma = {
      resume: { findUnique: jest.fn().mockResolvedValue({ ...resume, skills, isActive }) },
      vacancy: { findMany: jest.fn().mockResolvedValue([vacancy]) },
      match: { upsert, updateMany },
    } as unknown as PrismaService;

    return { service: new MatchingService(prisma), upsert, updateMany };
  }

  it('updates a qualifying match without resetting interest or related records', async () => {
    const { service, upsert, updateMany } = setup([{ name: 'React', level: 2 }]);

    await expect(service.matchResumeWithVacancies(resume.id)).resolves.toEqual([{ id: 'match' }]);

    expect(upsert).toHaveBeenCalledWith({
      where: { resumeId_vacancyId: { resumeId: resume.id, vacancyId: vacancy.id } },
      create: expect.objectContaining({ score: 3 }),
      update: { score: 3, criteriaScores: expect.any(Array) },
    });
    expect(updateMany).not.toHaveBeenCalled();
  });

  it('lowers the score of an existing match when a required skill is removed', async () => {
    const { service, upsert, updateMany } = setup([]);

    await expect(service.matchResumeWithVacancies(resume.id)).resolves.toEqual([]);

    expect(updateMany).toHaveBeenCalledWith({
      where: { resumeId: resume.id, vacancyId: vacancy.id },
      data: { score: 1, criteriaScores: expect.any(Array) },
    });
    expect(upsert).not.toHaveBeenCalled();
  });

  it('does not publish matches for inactive resumes', async () => {
    const { service, upsert, updateMany } = setup([{ name: 'React', level: 2 }], false);

    await expect(service.matchResumeWithVacancies(resume.id)).resolves.toEqual([]);

    expect(upsert).not.toHaveBeenCalled();
    expect(updateMany).not.toHaveBeenCalled();
  });
});

describe('Candidate invitations', () => {
  it('returns real assessment history and hides a draft card', async () => {
    const sentToCandidateAt = new Date('2026-01-01T10:00:00Z');
    const completedAt = new Date('2026-01-01T11:00:00Z');
    const vacancy = { title: 'Frontend developer', employer: { companyName: 'Example' } };
    const prisma = {
      candidateProfile: { findUnique: jest.fn().mockResolvedValue({ resumes: [{ id: 'resume' }] }) },
      invitation: {
        findMany: jest.fn().mockResolvedValue([
          {
            status: 'PENDING', vacancy,
            match: { selfAssessmentCard: { status: 'COMPLETED', sentToCandidateAt, completedAt } },
          },
          { status: 'ACCEPTED', vacancy, match: { selfAssessmentCard: { status: 'DRAFT' } } },
        ]),
      },
    } as unknown as PrismaService;

    const invitations = await new MatchingService(prisma).getCandidateInvitations('candidate');

    expect(invitations).toEqual([
      {
        status: 'pending', vacancy, vacancyTitle: vacancy.title, companyName: vacancy.employer.companyName,
        selfAssessmentCard: { status: 'COMPLETED', sentToCandidateAt, completedAt },
      },
      {
        status: 'accepted', vacancy, vacancyTitle: vacancy.title, companyName: vacancy.employer.companyName,
        selfAssessmentCard: null,
      },
    ]);
  });
});
