import { randomUUID } from 'node:crypto';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';

const databaseUrl = process.env.TEST_DATABASE_URL;
const runWithDatabase = databaseUrl ? describe : describe.skip;

runWithDatabase('TalentMatch hiring flow', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let initialized = false;
  const runId = randomUUID();
  const candidateEmail = `candidate-${runId}@example.com`;
  const employerEmail = `employer-${runId}@example.com`;
  const otherCandidateEmail = `other-candidate-${runId}@example.com`;
  const otherEmployerEmail = `other-employer-${runId}@example.com`;
  const skill = `Skill ${runId}`;

  async function startApp() {
    const module = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = module.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalPipes(new ValidationPipe({ transform: true, whitelist: true, forbidNonWhitelisted: true }));
    prisma = app.get(PrismaService);
    await app.init();
    initialized = true;
  }

  beforeAll(async () => {
    process.env.DATABASE_URL = databaseUrl;
    process.env.JWT_ACCESS_SECRET = randomUUID();
    process.env.JWT_REFRESH_SECRET = randomUUID();
    await startApp();
  });

  afterAll(async () => {
    try {
      if (initialized) {
        await prisma.user.deleteMany({ where: { email: { in: [candidateEmail, employerEmail, otherCandidateEmail, otherEmployerEmail] } } });
      }
    } finally {
      await app?.close();
    }
  });

  function http() {
    return request(app.getHttpServer());
  }

  it('publishes a resume and vacancy, completes a private assessment and accepts an invitation', async () => {
    const password = 'TalentMatchTest42';
    const candidate = await http().post('/api/auth/candidate/register')
      .send({ email: candidateEmail, password, fullName: 'Test Candidate' }).expect(201);
    const employer = await http().post('/api/auth/employer/register')
      .send({ email: employerEmail, password, companyName: 'Test Company', contactName: 'Test Recruiter' }).expect(201);
    expect(candidate.body.data.user.userType).toBe('CANDIDATE');
    expect(employer.body.data.user.userType).toBe('EMPLOYER');
    await http().get('/api/resumes').expect(401);
    await http().get('/api/vacancies').expect(401);
    await http().post('/api/auth/login').send({ email: candidateEmail, password: 'wrong-password' }).expect(401);
    const candidateLogin = await http().post('/api/auth/login').send({ email: candidateEmail, password }).expect(201);
    const employerLogin = await http().post('/api/auth/login').send({ email: employerEmail, password }).expect(201);
    const candidateAuth = `Bearer ${candidateLogin.body.data.token}`;
    const employerAuth = `Bearer ${employerLogin.body.data.token}`;
    const candidateVacancies = await http().get('/api/vacancies').set('Authorization', candidateAuth).expect(200);
    const employerResumes = await http().get('/api/resumes').set('Authorization', employerAuth).expect(200);
    for (const denied of [candidateVacancies, employerResumes]) {
      expect(denied.body.success).toBe(false);
      expect(denied.body.data).toBeUndefined();
    }

    const resume = await http().post('/api/resumes').set('Authorization', candidateAuth).send({
      title: 'Frontend developer',
      summary: 'Experienced developer for the TalentMatch integration test.',
      experiences: [{
        position: 'Developer', company: 'Test Company', location: 'Remote',
        startDate: '2020-01-01', isCurrent: true, description: 'Developed test applications.', achievements: [],
      }],
      educations: [],
      skills: [{ name: skill, level: 3, years: 2 }],
    }).expect(201);
    expect(resume.body.success).toBe(true);

    const vacancyDraft = {
      title: 'Frontend developer vacancy',
      description: 'A full-time role for an experienced developer.',
      location: 'Remote',
      employmentType: 'full-time',
      salary: { min: 100000, max: 150000, currency: 'RUB' },
      requirements: [{ category: 'hardSkill', name: skill, importance: 4, minimumLevel: 3, isRequired: true }],
    };
    const vacancy = await http().post('/api/vacancies').set('Authorization', employerAuth).send({
      ...vacancyDraft,
      selfAssessmentItems: [{ category: 'hardSkill', name: skill, normativeScore: 3, order: 1 }],
    }).expect(201);
    expect(vacancy.body.success).toBe(true);

    const otherCandidate = await http().post('/api/auth/candidate/register')
      .send({ email: otherCandidateEmail, password, fullName: 'Another Candidate' }).expect(201);
    await http().get(`/api/resumes/${resume.body.data.id}`)
      .set('Authorization', `Bearer ${otherCandidate.body.data.token}`).expect(403);
    const otherEmployer = await http().post('/api/auth/employer/register')
      .send({ email: otherEmployerEmail, password, companyName: 'Another Company', contactName: 'Other Recruiter' }).expect(201);
    const privateVacancy = await http().get(`/api/vacancies/${vacancy.body.data.id}`)
      .set('Authorization', `Bearer ${otherEmployer.body.data.token}`).expect(200);
    expect(privateVacancy.body.success).toBe(false);
    expect(privateVacancy.body.data).toBeUndefined();

    const matches = await http().get('/api/matching/employer/matches')
      .set('Authorization', employerAuth).expect(200);
    const match = matches.body.data.find((item) =>
      item.resumeId === resume.body.data.id && item.vacancyId === vacancy.body.data.id);
    expect(match).toEqual(expect.objectContaining({ score: 3 }));

    const draft = await http().post(`/api/matching/match/${match.id}/create-self-assessment`)
      .set('Authorization', employerAuth).expect(201);
    expect(draft.body.data.status).toBe('DRAFT');
    const cardUrl = `/api/matching/self-assessment/candidate/${draft.body.data.id}`;

    const forbiddenMatch = await http().put(`/api/matching/employer/match/${match.id}/interest`)
      .set('Authorization', candidateAuth).send({ interested: true }).expect(200);
    expect(forbiddenMatch.body.success).toBe(false);

    const hidden = await http().get(cardUrl).set('Authorization', candidateAuth).expect(200);
    expect(hidden.body.success).toBe(false);

    const sent = await http().post(`/api/matching/self-assessment/${draft.body.data.id}/send`)
      .set('Authorization', employerAuth).expect(201);
    expect(sent.body.data.status).toBe('SENT_TO_CANDIDATE');

    const cards = await http().get('/api/matching/self-assessment/candidate')
      .set('Authorization', candidateAuth).expect(200);
    const card = cards.body.data.find(({ id }) => id === draft.body.data.id);
    expect(card).toBeDefined();
    expect(card).not.toHaveProperty('employerScore');
    expect(card.items[0]).not.toHaveProperty('normativeScore');

    await http().post('/api/matching/invitations').set('Authorization', employerAuth)
      .send({ matchId: match.id, message: 'Приглашаем вас на собеседование.' })
      .expect(400);

    const completed = await http().post(`${cardUrl}/complete`).set('Authorization', candidateAuth)
      .send({ hasExperience: { [card.items[0].id]: true } }).expect(201);
    expect(completed.body.data.status).toBe('COMPLETED');
    expect(completed.body.data).not.toHaveProperty('employerScore');

    const invitation = await http().post('/api/matching/invitations').set('Authorization', employerAuth)
      .send({ matchId: match.id, message: 'Приглашаем вас на собеседование.', interviewFormat: 'VIDEO_CALL' })
      .expect(201);
    expect(invitation.body.success).toBe(true);

    await http().put(`/api/matching/invitations/${invitation.body.data.id}/status`)
      .set('Authorization', candidateAuth).send({ status: 'pending' }).expect(400);

    const response = await http().put(`/api/matching/invitations/${invitation.body.data.id}/status`)
      .set('Authorization', candidateAuth).send({ status: 'accepted' }).expect(200);
    expect(response.body.data.status).toBe('ACCEPTED');

    const invitations = await http().get('/api/matching/candidate/invitations')
      .set('Authorization', candidateAuth).expect(200);
    expect(invitations.body.data).toContainEqual(expect.objectContaining({
      id: invitation.body.data.id,
      status: 'accepted',
    }));

    const vacancyWithoutAssessment = await http().post('/api/vacancies').set('Authorization', employerAuth)
      .send({ ...vacancyDraft, title: 'Frontend vacancy without assessment' }).expect(201);
    expect(vacancyWithoutAssessment.body.success).toBe(true);

    const updatedMatches = await http().get('/api/matching/employer/matches')
      .set('Authorization', employerAuth).expect(200);
    const matchWithoutAssessment = updatedMatches.body.data.find((item) =>
      item.resumeId === resume.body.data.id && item.vacancyId === vacancyWithoutAssessment.body.data.id);
    expect(matchWithoutAssessment).toEqual(expect.objectContaining({ score: 3, selfAssessmentCard: null }));

    const directInvitation = await http().post('/api/matching/invitations').set('Authorization', employerAuth)
      .send({ matchId: matchWithoutAssessment.id, message: 'Приглашаем вас на собеседование.' }).expect(201);
    expect(directInvitation.body.success).toBe(true);
    const declined = await http().put(`/api/matching/invitations/${directInvitation.body.data.id}/status`)
      .set('Authorization', candidateAuth).send({ status: 'rejected' }).expect(200);
    expect(declined.body.data.status).toBe('REJECTED');

    await app.close();
    initialized = false;
    await startApp();
    const persistedResume = await http().get(`/api/resumes/${resume.body.data.id}`)
      .set('Authorization', candidateAuth).expect(200);
    const persistedVacancy = await http().get(`/api/vacancies/${vacancy.body.data.id}`)
      .set('Authorization', employerAuth).expect(200);
    const persistedInvitations = await http().get('/api/matching/candidate/invitations')
      .set('Authorization', candidateAuth).expect(200);
    expect(persistedResume.body.data.id).toBe(resume.body.data.id);
    expect(persistedVacancy.body.data.id).toBe(vacancy.body.data.id);
    expect(persistedInvitations.body.data).toEqual(expect.arrayContaining([
      expect.objectContaining({ id: invitation.body.data.id, status: 'accepted' }),
      expect.objectContaining({ id: directInvitation.body.data.id, status: 'rejected' }),
    ]));
  }, 30_000);
});
