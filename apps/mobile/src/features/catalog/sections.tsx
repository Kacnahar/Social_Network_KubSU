import type { ReactNode } from 'react';
import { t } from '../../i18n';
import { AdsIcon, BookIcon, CalendarIcon, JobIcon, ServiceIcon } from '../../ui/icons';

// Разделы каталога в том порядке, в каком они показаны плитками
export type CatalogTile = {
  key: 'schedule' | 'ads' | 'books' | 'services' | 'jobs';
  label: string;
  caption: string;
  icon: (color: string) => ReactNode;
};

export const CATALOG_TILES: readonly CatalogTile[] = [
  { key: 'schedule', get label() { return t('catalog.tiles.schedule'); }, get caption() { return t('catalog.tiles.scheduleCaption'); }, icon: (color) => <CalendarIcon color={color} /> },
  { key: 'ads', get label() { return t('catalog.tiles.ads'); }, get caption() { return t('catalog.tiles.adsCaption'); }, icon: (color) => <AdsIcon color={color} /> },
  { key: 'books', get label() { return t('catalog.tiles.books'); }, get caption() { return t('catalog.tiles.booksCaption'); }, icon: (color) => <BookIcon color={color} /> },
  { key: 'services', get label() { return t('catalog.tiles.services'); }, get caption() { return t('catalog.tiles.servicesCaption'); }, icon: (color) => <ServiceIcon color={color} /> },
  { key: 'jobs', get label() { return t('catalog.tiles.jobs'); }, get caption() { return t('catalog.tiles.jobsCaption'); }, icon: (color) => <JobIcon color={color} /> },
];
