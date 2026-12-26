const rules = new Intl.PluralRules('uk');
const forms = { one: 'пісня', few: 'пісні' };

// 1 пісня, 2 пісні, 5 пісень
export const countSongs = (count) =>
  `${count} ${forms[rules.select(count)] ?? 'пісень'}`;
