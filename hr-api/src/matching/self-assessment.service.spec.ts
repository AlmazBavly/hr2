import { BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SelfAssessmentService } from './self-assessment.service';

describe('Candidate self-assessments', () => {
  const card = {
    id: 'card',
    status: 'SENT_TO_CANDIDATE',
    employerScore: 4,
    match: { resumeId: 'resume' },
    items: [{ id: 'item', name: 'React', normativeScore: 4 }],
  };

  function setup(status = card.status) {
    const prisma = {
      candidateProfile: { findUnique: jest.fn().mockResolvedValue({ resumes: [{ id: 'resume' }] }) },
      match: { findMany: jest.fn().mockResolvedValue([{ id: 'match' }]) },
      selfAssessmentCard: {
        findUnique: jest.fn().mockResolvedValue({ ...card, status }),
        findMany: jest.fn().mockResolvedValue([{ ...card, items: [{ id: 'item', name: 'React' }] }]),
      },
    } as unknown as PrismaService;
    return new SelfAssessmentService(prisma);
  }

  it('keeps draft cards private even if the candidate knows the card ID', async () => {
    await expect(setup('DRAFT').getCardForCandidate('candidate', 'card')).rejects.toBeInstanceOf(NotFoundException);
  });

  it('omits internal scores from details and list responses', async () => {
    const service = setup();
    const details = await service.getCardForCandidate('candidate', 'card');
    const [listed] = await service.getCardsForCandidate('candidate');

    for (const candidateCard of [details, listed]) {
      expect(candidateCard).toMatchObject({ id: 'card', items: [{ id: 'item', name: 'React' }] });
      expect(candidateCard).not.toHaveProperty('employerScore');
      expect(candidateCard.items[0]).not.toHaveProperty('normativeScore');
    }
  });
  describe('completing an assessment', () => {
    const responses = {
      ...card,
      items: [
        { id: 'confirmed', name: 'React', normativeScore: 4 },
        { id: 'required', name: 'TypeScript', normativeScore: 3 },
        { id: 'optional', name: 'CSS', normativeScore: 2 },
      ],
    };

    function setupCompletion() {
      const update = jest.fn().mockResolvedValue(undefined);
      const findUnique = jest.fn()
        .mockResolvedValueOnce(responses)
        .mockResolvedValueOnce({ ...responses, status: 'COMPLETED', candidateScore: 2.5 });
      const prisma = {
        candidateProfile: { findUnique: jest.fn().mockResolvedValue({ resumes: [{ id: 'resume' }] }) },
        selfAssessmentCard: { findUnique, update },
      } as unknown as PrismaService;
      return { service: new SelfAssessmentService(prisma), update };
    }

    it('rejects an invalid answer without storing any answers', async () => {
      const { service, update } = setupCompletion();

      await expect(service.completeSelfAssessment('candidate', card.id, {
        hasExperience: { confirmed: true, required: false, unknown: false },
      })).rejects.toBeInstanceOf(BadRequestException);
      expect(update).not.toHaveBeenCalled();
    });

    it('stores the answers and status together and scores only applicable criteria', async () => {
      const { service, update } = setupCompletion();

      const completed = await service.completeSelfAssessment('candidate', card.id, {
        hasExperience: { confirmed: true, required: false, optional: false },
      });

      expect(update).toHaveBeenCalledTimes(1);
      expect(update).toHaveBeenCalledWith({
        where: { id: card.id, status: 'SENT_TO_CANDIDATE' },
        data: {
          status: 'COMPLETED', candidateScore: 2.5, completedAt: expect.any(Date),
          items: {
            update: [
              { where: { id: 'confirmed' }, data: { candidateHasExperience: true } },
              { where: { id: 'required' }, data: { candidateHasExperience: false } },
              { where: { id: 'optional' }, data: { candidateHasExperience: false } },
            ],
          },
        },
      });
      expect(completed.status).toBe('COMPLETED');
      expect(completed).not.toHaveProperty('employerScore');
    });
  });
});
