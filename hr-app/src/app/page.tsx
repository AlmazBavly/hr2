import { Header } from '@/components/layout/Header'
import { Hero } from '@/components/home/Hero'
import { HowItWorks } from '@/components/home/HowItWorks'
import { ScoringSystem } from '@/components/home/ScoringSystem'
import { Features } from '@/components/home/Features'
import { Footer } from '@/components/layout/Footer'
import styles from '@/components/home/Landing.module.css'

export default function Home() {
  return (
    <div className={`${styles.landing} min-h-screen`}>
      <Header />
      <main>
        <Hero />
        <div id="how-it-works" className="scroll-mt-16"><HowItWorks /></div>
        <ScoringSystem />
        <div id="features" className="scroll-mt-16"><Features /></div>
      </main>
      <Footer />
    </div>
  )
}
