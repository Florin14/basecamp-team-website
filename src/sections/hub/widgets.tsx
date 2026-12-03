import { useState } from 'react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  club,
  competitionById,
  contactChannels,
  goalDiff,
  isHome,
  leagueCompetitions,
  outcome,
  standingsFor,
  teamByName,
  useClubData,
  zoneOf,
} from '../../data';
import type { Article, CompetitionId, Match, Player } from '../../data';
import { useCountdown } from '../../hooks';
import {
  capitalize,
  cx,
  formatDate,
  formatShortDate,
  formatTime,
  formatWeekday,
  signed,
} from '../../lib/format';
import { ArrowRight, Facebook, Mail, Phone, Pin, Trophy, Users } from '../../components/ui/Icon';
import { PlayerPhoto } from '../../components/ui/PlayerPhoto';
import { TeamCrest } from '../../components/ui/TeamCrest';
import s from './widgets.module.css';

const pad = (n: number) => String(n).padStart(2, '0');
const teamLabel = (name: string, short: string) => (short === 'BSC' ? 'Base Camp' : name);

/* ---------- Tile: suprafața de bază, cu colțuri „HUD” ---------- */

type TileProps = {
  index?: string;
  label: string;
  action?: { to: string; label: string };
  className?: string;
  tone?: 'default' | 'accent';
  children: ReactNode;
  id?: string;
};

export function Tile({ index, label, action, className, tone = 'default', children, id }: TileProps) {
  return (
    <section
      id={id}
      className={cx(s.tile, tone === 'accent' && s.tileAccent, className)}
      aria-label={label}
    >
      <header className={s.tileHead}>
        <p className={s.tileLabel}>
          {index ? <span className={s.tileIndex}>{index}</span> : null}
          {label}
        </p>
        {action ? (
          <Link to={action.to} className={s.tileAction}>
            {action.label} <ArrowRight size={14} />
          </Link>
        ) : null}
      </header>
      {children}
    </section>
  );
}

/* ---------- Numărătoare inversă ---------- */

const units = ['zile', 'ore', 'min', 'sec'] as const;

export function HudCountdown({ kickoff }: { kickoff: string }) {
  const c = useCountdown(kickoff);
  const values = [c.days, c.hours, c.minutes, c.seconds];
  if (c.done) {
    return <p className={s.cdDone}>Ora de start a trecut — rezultatul oficial apare după actualizare.</p>;
  }
  return (
    <div className={s.countdown} role="timer" aria-live="off">
      {values.map((v, i) => (
        <div key={units[i]} className={s.cdUnit}>
          <span className={cx(s.cdValue, 'tabular')}>{pad(v)}</span>
          <span className={s.cdLabel}>{units[i]}</span>
        </div>
      ))}
    </div>
  );
}

/* ---------- Următorul meci, în format HUD ---------- */

export function NextMatchHud({ match }: { match: Match }) {
  const competition = competitionById(match.competition);
  return (
    <div className={s.next}>
      <p className={s.nextKicker}>
        <span className="pulse-dot" aria-hidden />
        Următorul meci
        <span className={s.nextComp}>
          <Trophy size={12} /> {competition.short} · {match.round}
        </span>
      </p>
      <div className={s.nextTeams}>
        <span className={s.nextTeam}>
          <TeamCrest src={match.home.crest} width={52} height={52} />
          <span>{teamLabel(match.home.name, match.home.short)}</span>
        </span>
        <span className={s.nextVs}>vs</span>
        <span className={s.nextTeam}>
          <TeamCrest src={match.away.crest} width={52} height={52} />
          <span>{teamLabel(match.away.name, match.away.short)}</span>
        </span>
      </div>
      <p className={s.nextWhen}>
        {match.kickoff
          ? `${capitalize(formatWeekday(match.kickoff))}, ${formatShortDate(match.kickoff)} · ${formatTime(match.kickoff)}`
          : 'Data și ora urmează să fie anunțate'}
      </p>
      <p className={s.nextWhere}>
        <Pin size={14} /> {match.venue} · {isHome(match) ? 'acasă' : 'deplasare'}
      </p>
      {match.kickoff ? <HudCountdown kickoff={match.kickoff} /> : null}
    </div>
  );
}

/* ---------- Ultimul rezultat, pe o linie (în tile-ul accent) ---------- */

export function LastResultLine({ match }: { match: Match }) {
  const res = outcome(match);
  return (
    <p className={s.last}>
      <span className={s.lastLabel}>Ultimul rezultat</span>
      <span className={s.lastBody}>
        <span className={s.lastTeam}>{teamLabel(match.home.name, match.home.short)}</span>
        <b className="tabular">
          {match.score?.home}–{match.score?.away}
        </b>
        <span className={s.lastTeam}>{teamLabel(match.away.name, match.away.short)}</span>
      </span>
      {res ? <span className={cx(s.resBadge, outcomeCls[res])}>{res}</span> : null}
    </p>
  );
}

/* ---------- Poziția clubului în fiecare campionat ---------- */

export function LeaguePositions() {
  const { standings } = useClubData();
  return (
    <ul className={s.positions}>
      {leagueCompetitions().map((c) => {
        const table = standingsFor(c.id, 'regular', standings);
        const row = table.find((r) => r.team === club.name);
        return (
          <li key={c.id}>
            <span className={s.posDot} style={{ background: c.accent }} aria-hidden />
            <span className={s.posName}>{c.short}</span>
            <span className={cx(s.posValue, 'tabular')}>
              {row ? (
                <>
                  <b>{row.position}</b>/{table.length}
                </>
              ) : (
                '—'
              )}
            </span>
            <span className={cx(s.posPts, 'tabular')}>{row ? `${row.points} p` : ''}</span>
          </li>
        );
      })}
    </ul>
  );
}

/* ---------- Rând de rezultat ---------- */

const outcomeCls = { V: s.win, E: s.draw, 'Î': s.loss } as const;

export function ResultRow({ match }: { match: Match }) {
  const res = outcome(match);
  const competition = competitionById(match.competition);
  return (
    <li className={s.result}>
      <span className={cx(s.resBadge, res && outcomeCls[res])} aria-label={res ?? 'programat'}>
        {res ?? '·'}
      </span>
      <span className={s.resTeams}>
        <span className={s.resTeam}>
          <TeamCrest src={match.home.crest} width={20} height={20} loading="lazy" />
          <span>{teamLabel(match.home.name, match.home.short)}</span>
        </span>
        <span className={s.resTeam}>
          <TeamCrest src={match.away.crest} width={20} height={20} loading="lazy" />
          <span>{teamLabel(match.away.name, match.away.short)}</span>
        </span>
      </span>
      {match.score ? (
        <span className={cx(s.resScore, 'tabular')}>
          <b>{match.score.home}</b>
          <b>{match.score.away}</b>
        </span>
      ) : (
        <span className={s.resScore}>
          <b>{match.kickoff ? formatTime(match.kickoff) : '—'}</b>
        </span>
      )}
      <span className={s.resMeta}>
        {competition.short}
        <br />
        {match.kickoff ? formatShortDate(match.kickoff) : match.round}
      </span>
    </li>
  );
}

export function ResultList({ matches }: { matches: Match[] }) {
  return (
    <ul className={s.results}>
      {matches.map((m) => (
        <ResultRow key={m.id} match={m} />
      ))}
    </ul>
  );
}

/* ---------- Clasament compact, cu comutator de competiție ---------- */

export function MiniStandings({ limit }: { limit?: number }) {
  const leagues = leagueCompetitions();
  const [active, setActive] = useState<CompetitionId>(leagues[0].id);
  const { standings } = useClubData();
  const table = standingsFor(active, 'regular', standings);
  const rows = limit ? table.slice(0, limit) : table;
  const us = table.find((r) => r.team === club.name);
  const shown = us && !rows.includes(us) ? [...rows, us] : rows;

  return (
    <div className={s.standings}>
      <div className={s.seg} role="group" aria-label="Alege competiția">
        {leagues.map((c) => (
          <button
            key={c.id}
            type="button"
            className={cx(s.segBtn, active === c.id && s.segActive)}
            aria-pressed={active === c.id}
            onClick={() => setActive(c.id)}
          >
            {c.short}
          </button>
        ))}
      </div>
      {shown.length ? (
        <table className={s.table}>
          <caption className="sr-only">Clasament {competitionById(active).name}</caption>
          <thead>
            <tr>
              <th scope="col">#</th>
              <th scope="col" className={s.tTeam}>
                Echipă
              </th>
              <th scope="col">M</th>
              <th scope="col">GD</th>
              <th scope="col">P</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((row) => {
              const zone = zoneOf(active, row.position, 'regular', standings);
              const ours = row.team === club.name;
              return (
                <tr key={row.team} className={cx(ours && s.tOurs, zone && s[`z_${zone}`])}>
                  <td className="tabular">{row.position}</td>
                  <td className={s.tTeam}>
                    <TeamCrest src={teamCrestFor(row.team)} width={18} height={18} loading="lazy" />
                    <span>{row.team}</span>
                  </td>
                  <td className="tabular">{row.played}</td>
                  <td className="tabular">{signed(goalDiff(row))}</td>
                  <td className={cx(s.tPts, 'tabular')}>{row.points}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      ) : (
        <p className={s.empty}>Clasamentul nu a fost publicat încă.</p>
      )}
    </div>
  );
}

const teamCrestFor = (name: string) => teamByName(name)?.crest;

/* ---------- Jucător, ca „cip” rotund ---------- */

export function PlayerChip({ player }: { player: Player }) {
  return (
    <Link to="/lot" className={s.chip} aria-label={`${player.name}, ${player.position}`}>
      <span className={s.chipPhoto}>
        <PlayerPhoto src={player.photo} alt="" width={72} height={72} loading="lazy" />
        <span className={s.chipNum}>{player.number}</span>
      </span>
      <span className={s.chipName}>{player.name}</span>
      <span className={s.chipPos}>{player.position}</span>
    </Link>
  );
}

/* ---------- Știre, ca rând ---------- */

export function NewsRow({ article, big }: { article: Article; big?: boolean }) {
  return (
    <Link to={`/stiri/${article.slug}`} className={cx(s.news, big && s.newsBig)}>
      <span className={s.newsMedia}>
        <img src={article.image} alt="" loading="lazy" />
      </span>
      <span className={s.newsBody}>
        <span className={s.newsCat}>{article.category}</span>
        <span className={s.newsTitle}>{article.title}</span>
        <time className={s.newsDate} dateTime={article.date}>
          {formatDate(article.date)}
        </time>
      </span>
    </Link>
  );
}

/* ---------- Bilanț ---------- */

export function StatGrid({ items }: { items: { label: string; value: ReactNode }[] }) {
  return (
    <dl className={s.stats}>
      {items.map((it) => (
        <div key={it.label} className={s.stat}>
          <dd className="tabular">{it.value}</dd>
          <dt>{it.label}</dt>
        </div>
      ))}
    </dl>
  );
}

/* ---------- Canalele de contact ---------- */

const channelIcons = { jucatori: Users, parteneri: Trophy, presa: Mail } as const;

export function ContactChannels() {
  return (
    <div className={s.channels}>
      {contactChannels.map((ch) => {
        const Icon = channelIcons[ch.id];
        return (
          <a key={ch.id} href={`mailto:${ch.email}`} className={s.channel}>
            <span className={s.channelIcon} aria-hidden>
              <Icon size={18} />
            </span>
            <span className={s.channelText}>
              <span className={s.channelTitle}>{ch.title}</span>
              <span className={s.channelPerson}>{ch.person}</span>
            </span>
            <ArrowRight size={16} className={s.channelArrow} />
          </a>
        );
      })}
      <div className={s.channelLinks}>
        <a href={`tel:${club.contact.phone.replace(/\s/g, '')}`}>
          <Phone size={15} /> {club.contact.phone}
        </a>
        {club.socials.map((so) => (
          <a key={so.name} href={so.url} target="_blank" rel="noreferrer">
            <Facebook size={15} /> {so.name}
          </a>
        ))}
      </div>
    </div>
  );
}
