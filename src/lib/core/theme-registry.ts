import type { Component } from 'svelte';
import Home from '../themes/plain/Home.svelte';
import Category from '../themes/plain/Category.svelte';
import Item from '../themes/plain/Item.svelte';
import TownView from '../themes/town/TownView.svelte';

export type Theme = {
  id: string;
  name: string;
  playable: boolean;
  Home: Component<any>;
  Category: Component<any>;
  Item: Component<any>;
};

export const themes: Record<string, Theme> = {
  plain: {
    id: 'plain',
    name: 'Simple view',
    playable: false,
    Home,
    Category,
    Item
  },
  town: {
    id: 'town',
    name: 'Town',
    playable: true,
    Home: TownView,
    Category: TownView,
    Item: TownView
  }
};

export const themeOptions = Object.values(themes).map(({ id, playable }) => ({ id, playable }));
