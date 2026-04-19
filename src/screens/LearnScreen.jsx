import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const cards = [
  {
    title: 'Why anxiety happens',
    emoji: '🧠',
    content: 'Anxiety is your nervous system\'s alarm system. When it detects a threat (real or imagined), it triggers fight-or-flight: increased heart rate, rapid breathing, muscle tension. It\'s trying to protect you. The problem: sometimes the alarm misfires. But your body knows how to calm down—it just needs time and practice.'
  },
  {
    title: 'The anxiety cycle',
    emoji: '🔄',
    content: 'Physical symptoms → scary thoughts → more anxiety → stronger physical symptoms. It\'s a loop. The good news? You can break it. By calming your body through breathing, you calm your mind. By challenging catastrophic thoughts, you calm your body. You have more control than it feels.'
  },
  {
    title: 'Overthinking explained',
    emoji: '💭',
    content: 'Anxiety makes your mind search for danger. It replays past embarrassments, imagines future disasters, and demands certainty it can\'t have. This overthinking is a symptom, not truth. When you notice rumination, that\'s your cue to breathe, ground yourself, and redirect your attention. The thoughts will pass.'
  },
  {
    title: 'The avoidance trap',
    emoji: '🪤',
    content: 'Avoiding triggers gives temporary relief but trains your nervous system that the trigger is dangerous. This makes anxiety stronger over time. Healing means gradually facing fears (at your own pace) so your nervous system learns: "This is safe." Courage is moving forward despite fear.'
  },
  {
    title: 'Self-compassion works',
    emoji: '💛',
    content: 'Beating yourself up for having anxiety makes it worse. Instead: acknowledge the fear, thank your body for trying to protect you, and gently remind yourself that you\'re safe. This is how nervous systems calm down—through safety and kindness, not force.'
  },
  {
    title: 'You\'re not alone',
    emoji: '🌿',
    content: 'Millions of people experience anxiety every single day. It\'s not weakness. It\'s not permanent. And you have the power to work with it. Every breath, every grounded moment, every challenged thought—that\'s healing. Keep going. You\'ve got this.'
  }
]

const variants = {
  enter: (dir) => ({
    x: dir > 0 ? 340 : -340,
    opacity: 0,
    scale: 0.92,
  }),
  center: {
    x: 0,
    opacity: 1,
    scale: 1,
    transition: { type: 'spring', stiffness: 300, damping: 30 }
  },
  exit: (dir) => ({
    x: dir > 0 ? -340 : 340,
    opacity: 0,
    scale: 0.92,
    transition: { duration: 0.2 }
  })
}

export default function LearnScreen() {
  const [[current, direction], setPage] = useState([0, 0])

  const go = (newDir) => {
    setPage(([prev]) => {
      const next = (prev + newDir + cards.length) % cards.length
      return [next, newDir]
    })
  }

  const handleDragEnd = (_, info) => {
    if (info.offset.x < -60) go(1)
    else if (info.offset.x > 60) go(-1)
  }

  const card = cards[current]

  return (
    <div className="screen screen-center" style={{ overflow: 'hidden' }}>
      <div style={{ marginBottom: '8px', textAlign: 'center', padding: '0 24px' }}>
        <h2>Learn about anxiety</h2>
        <p className="text-muted">Swipe to explore</p>
      </div>

      <div style={{ position: 'relative', width: '100%', maxWidth: '420px', margin: '0 auto', height: '380px', overflow: 'hidden' }}>
        <AnimatePresence custom={direction} mode="popLayout">
          <motion.div
            key={current}
            custom={direction}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.15}
            onDragEnd={handleDragEnd}
            style={{
              position: 'absolute',
              inset: 0,
              cursor: 'grab',
              userSelect: 'none',
            }}
            whileTap={{ cursor: 'grabbing' }}
          >
            <div
              className="swipe-card"
              style={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                padding: '32px 28px',
                gap: '16px',
              }}
            >
              <motion.div
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.15, type: 'spring', stiffness: 400 }}
                style={{ fontSize: '2.8rem', textAlign: 'center' }}
              >
                {card.emoji}
              </motion.div>
              <motion.h2
                initial={{ y: 12, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.18 }}
                style={{ fontSize: '1.5rem', color: 'var(--lavender-dk)', textAlign: 'center', marginBottom: '4px' }}
              >
                {card.title}
              </motion.h2>
              <motion.p
                initial={{ y: 12, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.22 }}
                style={{ fontSize: '0.97rem', lineHeight: '1.8', color: 'var(--text)', textAlign: 'center' }}
              >
                {card.content}
              </motion.p>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Progress dots */}
      <div className="swipe-indicators" style={{ marginTop: '20px' }}>
        {cards.map((_, i) => (
          <motion.div
            key={i}
            className={`dot-indicator ${i === current ? 'active' : ''}`}
            animate={{ scale: i === current ? 1.3 : 1, opacity: i === current ? 1 : 0.4 }}
            transition={{ type: 'spring', stiffness: 400, damping: 20 }}
            onClick={() => setPage(([prev]) => [i, i > prev ? 1 : -1])}
            style={{ cursor: 'pointer' }}
          />
        ))}
      </div>

      <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: '12px' }}>
        {current + 1} / {cards.length}
      </p>

      <div style={{ height: '40px' }} />
    </div>
  )
}
