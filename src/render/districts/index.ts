import { bornholmer } from './bornholmer';
import { chop } from './chop';
import { cuba } from './cuba';
import { moscow } from './moscow';
import { arctic } from './arctic';
import { bratsk } from './bratsk';
import { algiers } from './algiers';
import { syria } from './syria';
import { kowloon } from './kowloon';
import { vienna } from './vienna';
import { panmunjom } from './panmunjom';
import { berlin } from './berlin';
import type { Design } from './kit';

export const districts: Partial<Record<string, Design>> = {
  m1_berlin_1952: berlin,
  m_chalk_line: panmunjom,
  m_sector_coin: vienna,
  m2_hong_kong_1956: kowloon,
  m_jack_iron: syria,
  m_lime_roof: algiers,
  m_coffer_pit: bratsk,
  m3_arctic_1959: arctic,
  m_diesel_hall: moscow,
  m_cane_reel: cuba,
  m_gauge_pit: chop,
  m_the_opening: bornholmer,
};
