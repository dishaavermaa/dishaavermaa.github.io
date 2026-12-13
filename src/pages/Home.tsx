import { Hero } from '../sections/Hero'
import { Work } from '../sections/Work'
import { Experience } from '../sections/Experience'
import { Scope } from '../sections/Scope'
import { About } from '../sections/About'
import { Contact } from '../sections/Contact'
import { ScrollBlob } from '../components/ScrollBlob'

export function Home() {
  return (
    <>
      <main id="main">
        <Hero />
        <Work />
        <Experience />
        <Scope />
        <About />
        <Contact />
      </main>
      {/* viewport-fixed companion; persists across sections until Contact */}
      <ScrollBlob />
    </>
  )
}
