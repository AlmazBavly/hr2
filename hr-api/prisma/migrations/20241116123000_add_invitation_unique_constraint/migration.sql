-- CreateIndex
CREATE UNIQUE INDEX "Invitation_matchId_fromEmployer_status_key" ON "Invitation"("matchId", "fromEmployer", "status");

-- CreateIndex
CREATE INDEX "Invitation_matchId_idx" ON "Invitation"("matchId");

-- CreateIndex
CREATE INDEX "Invitation_status_idx" ON "Invitation"("status");

