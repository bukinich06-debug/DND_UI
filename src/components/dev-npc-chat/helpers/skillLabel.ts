const SKILL_LABELS: Record<string, string> = {
  persuasion: "Убеждение",
  deception: "Обман",
  intimidation: "Запугивание",
  insight: "Проницательность",
  perception: "Внимательность",
  investigation: "Анализ",
  performance: "Выступление",
  history: "История",
  arcana: "Магия",
  religion: "Религия",
  nature: "Природа",
  survival: "Выживание",
  medicine: "Медицина",
  stealth: "Скрытность",
  sleight_of_hand: "Ловкость рук",
  sleightOfHand: "Ловкость рук",
  athletics: "Атлетика",
  acrobatics: "Акробатика",
  animal_handling: "Уход за животными",
  animalHandling: "Уход за животными",
}

export const skillLabel = (skill: string): string =>
  SKILL_LABELS[skill] ?? SKILL_LABELS[skill.toLowerCase()] ?? skill
