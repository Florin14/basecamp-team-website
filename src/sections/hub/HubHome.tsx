import {
  club,
  competitions,
  formGuide,
  gallery,
  isOurMatch,
  latestNews,
  nextMatch,
  record,
  results,
  squad,
  staff,
  useClubData,
} from '../../data';
import { useMediaQuery, useScramble } from '../../hooks';
import { FormPills } from '../../components/cards';
import { Button } from '../../components/ui/Button';
import { ArrowRight, Trophy, Users } from '../../components/ui/Icon';
import { MeshBackground } from '../../components/ui/MeshBackground';
import { Reveal } from '../../components/ui/Reveal';
import {
  ContactChannels,
  LastResultLine,
  LeaguePositions,
  MiniStandings,
  NewsRow,
  NextMatchHud,
  PlayerChip,
  ResultList,
  StatGrid,
  Tile,
} from './widgets';
import styles from './HubHome.module.css';

/**
 * „Hub”: pagina principală ca un panou de bord.
 * Tot ce contează (meci, clasament, formă, lot, știri, contact) încape
 * pe ~2 ecrane pe laptop și pe ~4 pe telefon, fără secțiuni de prezentare lungi.
 */
export function HubHome() {
  const { matches } = useClubData();
  const next = nextMatch(matches);
  const narrow = useMediaQuery('(max-width: 640px)');
  const played = results(matches).filter(isOurMatch);
  // Pe laptop tile-ul are loc pentru mai multe rezultate.
  const recent = played.slice(0, narrow ? 3 : 5);
  const last = played[0];
  const tally = record(matches);
  const form = formGuide(5, matches);
  const tablet = useMediaQuery('(max-width: 1080px)');
  const news = latestNews(tablet ? 4 : 5);
  const coordinator = staff[0];
  const { ref: scrambleRef } = useScramble<HTMLSpanElement>(club.motto, { auto: true });

  // Căpitanul primul, apoi după număr.
  const players = [...squad].sort(
    (a, b) => Number(Boolean(b.captain)) - Number(Boolean(a.captain)) || a.number - b.number,
  );

  return (
    <div className={styles.page}>
      <MeshBackground grid />
      <div className={`shell ${styles.grid}`}>
        {/* ---------- Hero ---------- */}
        <Reveal className={styles.hero} variant="fade-up">
          <div className={styles.heroText}>
            <p className={styles.heroEyebrow}>
              <span className="pulse-dot" aria-hidden />
              <span className={styles.heroCity}>{club.city} · </span>sezonul {club.season}
            </p>
            <h1 className={styles.heroTitle}>
              FC Base <span className="grad--live">Camp</span>
            </h1>
            <p className={styles.heroMotto}>
              <span ref={scrambleRef}>{club.motto}</span>
            </p>
            <p className={styles.heroLine}>
              Echipă de minifotbal de la <strong>{club.venue}</strong>. Program, rezultate,
              clasamente și lotul — dintr-o privire.
            </p>
            <div className={styles.heroCta}>
              <Button to="/meciuri" size="sm" glow>
                <Trophy size={15} /> Meciuri
              </Button>
              <Button to="/lot" size="sm" variant="ghost">
                <Users size={15} /> Lotul <ArrowRight size={14} />
              </Button>
            </div>
          </div>
          <div className={styles.heroCrest} aria-hidden>
            <span className={styles.ring} />
            <span className={styles.ring2} />
            <img src={club.crest} alt="" width={180} height={180} />
          </div>
          <ul className={styles.ticker} aria-label="Competiții">
            {competitions.map((c) => (
              <li key={c.id}>
                <span style={{ background: c.accent }} aria-hidden />
                {c.name}
              </li>
            ))}
            <li>
              <span aria-hidden />
              Turnee naționale FRM
            </li>
          </ul>
        </Reveal>

        {/* ---------- Următorul meci ---------- */}
        {next ? (
          <Reveal className={styles.next} variant="fade-up" delay={80}>
            <Tile
              index="01"
              label="Meci"
              tone="accent"
              action={{ to: '/meciuri', label: 'Program' }}
              className={styles.fill}
            >
              <NextMatchHud match={next} />
              <div className={styles.nextFoot}>
                {last ? <LastResultLine match={last} /> : null}
                <div className={styles.nextCta}>
                  <Button to="/meciuri" variant="light" size="sm">
                    Programul complet <ArrowRight size={14} />
                  </Button>
                  <Button to="/lot" variant="outline-light" size="sm">
                    Lotul
                  </Button>
                </div>
              </div>
            </Tile>
          </Reveal>
        ) : null}

        {/* ---------- Clasament ---------- */}
        <Reveal className={styles.stand} variant="fade-up" delay={120}>
          <Tile
            index="02"
            label="Clasament"
            action={{ to: '/meciuri', label: 'Complet' }}
            className={styles.fill}
          >
            <MiniStandings limit={6} />
          </Tile>
        </Reveal>

        {/* ---------- Rezultate ---------- */}
        <Reveal className={styles.res} variant="fade-up" delay={160}>
          <Tile
            index="03"
            label="Rezultate"
            action={{ to: '/meciuri', label: 'Toate' }}
            className={styles.fill}
          >
            {recent.length ? (
              <ResultList matches={recent} />
            ) : (
              <p className={styles.muted}>Niciun meci jucat încă.</p>
            )}
          </Tile>
        </Reveal>

        {/* ---------- Bilanț ---------- */}
        <Reveal className={styles.form} variant="fade-up" delay={200}>
          <Tile index="04" label="Bilanț" className={styles.fill}>
            <StatGrid
              items={[
                { label: 'Meciuri', value: tally.played },
                { label: 'Victorii', value: tally.won },
                { label: 'Goluri', value: tally.scored },
                { label: 'Primite', value: tally.conceded },
              ]}
            />
            <LeaguePositions />
            {form.length ? (
              <div className={styles.formRow}>
                <span>Forma</span>
                <FormPills form={form} />
              </div>
            ) : null}
          </Tile>
        </Reveal>

        {/* ---------- Lot ---------- */}
        <Reveal className={styles.squad} variant="fade-up">
          <Tile
            index="05"
            label={`Lot · ${squad.length} jucători`}
            action={{ to: '/lot', label: 'Tot lotul' }}
            className={styles.fill}
          >
            <div className={styles.squadRail} tabIndex={0} aria-label="Jucători">
              {players.map((p) => (
                <PlayerChip key={p.id} player={p} />
              ))}
            </div>
          </Tile>
        </Reveal>

        {/* ---------- Știri ---------- */}
        <Reveal className={styles.news} variant="fade-up" delay={80}>
          <Tile
            index="06"
            label="Știri"
            action={{ to: '/stiri', label: 'Toate' }}
            className={styles.fill}
          >
            <div className={styles.newsList}>
              {news.map((a, i) => (
                <NewsRow key={a.slug} article={a} big={narrow && i === 0} />
              ))}
            </div>
          </Tile>
        </Reveal>

        {/* ---------- Club ---------- */}
        <Reveal className={styles.club} variant="fade-up">
          <Tile index="07" label="Club" action={{ to: '/club', label: 'Povestea' }} className={styles.fill}>
            <p className={styles.clubText}>
              Din {club.founded}, la {club.venue}. Minifotbal cu reprize scurte și schimbări
              nelimitate — de asta jucăm pe rotație, cu tot lotul.
            </p>
            <StatGrid
              items={[
                { label: 'Înființat', value: club.founded },
                { label: 'Competiții', value: competitions.length },
                { label: 'Zile / săpt.', value: club.weeklyDays },
                { label: 'Jucători', value: squad.length },
              ]}
            />
            <p className={styles.coord}>
              <img src={coordinator.photo} alt="" width={36} height={36} />
              <span>
                <b>{coordinator.name}</b>
                {coordinator.role}
              </span>
            </p>
          </Tile>
        </Reveal>

        {/* ---------- Galerie (doar dacă există fotografii) ---------- */}
        {gallery.length ? (
        <Reveal className={styles.gallery} variant="fade-up" delay={80}>
          <Tile index="08" label="Galerie" className={styles.fill}>
            <div className={styles.galleryGrid}>
              {gallery.slice(0, 4).map((photo) => (
                <figure key={photo.id}>
                  <img src={photo.src} alt={photo.caption} loading="lazy" />
                  <figcaption>{photo.caption}</figcaption>
                </figure>
              ))}
            </div>
          </Tile>
        </Reveal>
        ) : null}

        {/* ---------- Contact ---------- */}
        <Reveal className={styles.contact} variant="fade-up" delay={160}>
          <Tile
            id="contact"
            index="09"
            label="Contact"
            action={{ to: '/sponsorizare', label: 'Sponsorizare' }}
            className={styles.fill}
          >
            <ContactChannels />
          </Tile>
        </Reveal>
      </div>
    </div>
  );
}
