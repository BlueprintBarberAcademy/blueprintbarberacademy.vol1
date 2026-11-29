export const reviewTopics = [
  'Member Access',
  'Ambassador Access',
  'Video Access',
  'Manual Access',
  'Haircut Access',
  'Shave/Beard Access',
  'For Men (Free)',
  '"1 on 1" Private Class',
  'Advanced Training',
  '"Personal" Group Class',
  '"Look & Learn" Show',
  'Barber Service (Client)',
] as const;

export function getReviewTheme(name: string, theme: string) {
  const firstName = name.trim().split(/\s+/)[0]?.toLowerCase();

  if (firstName === 'vadym') return '"1 on 1" Private Class';
  if (firstName === 'ola') return '"Personal" Group Class';

  return theme;
}
