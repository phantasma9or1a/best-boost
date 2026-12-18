import { useState } from 'react';

/**
 * Состояние формы: значения, «тронутые» поля и ошибки.
 * Ошибка поля показывается после blur или после первой попытки отправки.
 */
export default function useForm(initial, validate) {
  const [values, setValues] = useState(initial);
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const errors = validate(values);

  const bind = (name) => ({
    value: values[name],
    onChange: (e) => setValues((v) => ({ ...v, [name]: e.target.value })),
    onBlur: () => setTouched((t) => ({ ...t, [name]: true })),
    error: touched[name] || submitted ? errors[name] : undefined,
  });

  const reset = (next = initial) => {
    setValues(next);
    setTouched({});
    setSubmitted(false);
  };

  return {
    values,
    setValues,
    errors,
    bind,
    submitted,
    setSubmitted,
    reset,
    isValid: Object.keys(errors).length === 0,
  };
}
