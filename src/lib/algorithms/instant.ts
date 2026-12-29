/**
 * Services start without being downloaded, which the others include in their results. By the
 * name, "Thea (instant)", so that copies count too. Ignis comes with only its id.
 */
export const isInstant = (name: string): boolean =>
  /(\(instant\)|_instant)$/.test(name);
