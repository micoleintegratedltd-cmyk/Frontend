import { useCallback, useState } from 'react';

export function useFormState(initialValues) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});

  const setField = useCallback((name, value) => {
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => (current[name] ? { ...current, [name]: '' } : current));
  }, []);

  const field = (name) => ({
    name,
    value: values[name],
    onChange: (event) => setField(name, event.target.value),
    error: errors[name],
  });

  return { values, errors, setErrors, setField, field };
}
