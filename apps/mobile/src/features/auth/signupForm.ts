import { PASSWORD_MAX, PASSWORD_MIN, PROFILE_NAME_MAX, authStartRequestSchema, passwordErrorKey } from '@app/shared';
import { t } from '../../i18n';
import type { SignupRole } from './registration';
import { dateFormat } from '../../i18n/format';

export const MIN_AGE = 14;
export const TEACHER_ID_MAX = 32;

export type Gender = 'male' | 'female';
export type DateParts = { day: number; month: number; year: number };

export type SignupValues = {
  lastName: string;
  firstName: string;
  email: string;
  password: string;
  passwordRepeat: string;
  // Только студент
  gender: Gender | null;
  birthDate: DateParts | null;
  isGraduate: boolean;
  // Только преподаватель
  patronymic: string;
  noPatronymic: boolean;
  teacherId: string;
};

export type SignupField = 'lastName' | 'firstName' | 'patronymic' | 'email' | 'password' | 'passwordRepeat' | 'gender' | 'birthDate' | 'teacherId';
export type SignupErrors = Partial<Record<SignupField, string>>;

export const emptySignupValues: SignupValues = {
  lastName: '',
  firstName: '',
  email: '',
  password: '',
  passwordRepeat: '',
  gender: null,
  birthDate: null,
  isGraduate: false,
  patronymic: '',
  noPatronymic: false,
  teacherId: '',
};

// Имя: только буквы, пробел, дефис и апостроф; начинается с буквы
const NAME = /^\p{L}[\p{L}\s'’-]*$/u;
const PART_MAX = 40;

function nameError(value: string, empty: string): string | undefined {
  const text = value.trim();
  if (text === '') return empty;
  if (/\d/.test(text)) return t('auth.errors.noDigits');
  if (!NAME.test(text)) return t('auth.errors.lettersOnly');
  if (text.length > PART_MAX) return t('auth.errors.maxLength', { count: PART_MAX });
  return undefined;
}

export function daysInMonth(month: number, year: number): number {
  return new Date(year, month, 0).getDate();
}

// Полных лет на сегодня
export function ageOn(birth: DateParts, today: Date): number {
  const hadBirthday =
    today.getMonth() + 1 > birth.month || (today.getMonth() + 1 === birth.month && today.getDate() >= birth.day);
  return today.getFullYear() - birth.year - (hadBirthday ? 0 : 1);
}

export function validateSignup(role: SignupRole, values: SignupValues, today: Date = new Date()): SignupErrors {
  const errors: SignupErrors = {};

  const lastName = nameError(values.lastName, t('auth.errors.enterLastName'));
  if (lastName) errors.lastName = lastName;
  const firstName = nameError(values.firstName, t('auth.errors.enterFirstName'));
  if (firstName) errors.firstName = firstName;
  if (!lastName && !firstName && displayNameOf(values).length > PROFILE_NAME_MAX) {
    errors.lastName = t('auth.errors.nameTooLong', { count: PROFILE_NAME_MAX });
  }

  if (values.email.trim() === '') errors.email = t('auth.errors.enterEmail');
  else if (!authStartRequestSchema.shape.email.safeParse(values.email).success) errors.email = t('auth.errors.badEmail');

  // Пароль проверяется теми же правилами, что и на сервере
  const password = passwordErrorKey(values.password);
  if (password) errors.password = t(`errors.password.${password}`, { min: PASSWORD_MIN, max: PASSWORD_MAX });
  if (values.passwordRepeat !== values.password || values.passwordRepeat === '') errors.passwordRepeat = values.passwordRepeat === '' ? t('auth.errors.repeatPassword') : t('auth.errors.passwordsDiffer');

  if (role === 'student') {
    if (!values.gender) errors.gender = t('auth.errors.chooseGender');
    if (!values.birthDate) errors.birthDate = t('auth.errors.chooseBirth');
    else if (ageOn(values.birthDate, today) < MIN_AGE) errors.birthDate = t('auth.errors.minAge', { count: MIN_AGE });
  } else {
    if (!values.noPatronymic) {
      const patronymic = nameError(values.patronymic, t('auth.errors.enterPatronymic'));
      if (patronymic) errors.patronymic = patronymic;
    }
    const id = values.teacherId.trim();
    if (id === '') errors.teacherId = t('auth.errors.enterNumber');
    else if (!/^[\p{L}\d-]+$/u.test(id)) errors.teacherId = t('auth.errors.idChars');
    else if (id.length > TEACHER_ID_MAX) errors.teacherId = t('auth.errors.maxLength', { count: TEACHER_ID_MAX });
  }

  return errors;
}

// Имя для открытого профиля: «Имя Фамилия»
export function displayNameOf(values: Pick<SignupValues, 'firstName' | 'lastName'>): string {
  return `${values.firstName.trim()} ${values.lastName.trim()}`.trim();
}

// Названия месяцев берутся у Intl на языке интерфейса; массив с геттерами, чтобы язык подхватывался при каждом чтении
export const MONTHS: string[] = Array.from({ length: 12 }, () => '');
for (let i = 0; i < 12; i++) {
  Object.defineProperty(MONTHS, i, {
    enumerable: true,
    get: () => {
      const name = dateFormat({ month: 'long' }).format(new Date(2000, i, 1));
      return name.charAt(0).toUpperCase() + name.slice(1);
    },
  });
}

export function formatDate(date: DateParts): string {
  const month = dateFormat({ day: 'numeric', month: 'long' })
    .formatToParts(new Date(date.year, date.month - 1, date.day))
    .find((part) => part.type === 'month')?.value;
  return `${date.day} ${month} ${date.year}`;
}
