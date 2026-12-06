import { redirect } from 'next/navigation'

export default async function CandidateDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  redirect(`/employer/matches/${encodeURIComponent(id)}`)
}
