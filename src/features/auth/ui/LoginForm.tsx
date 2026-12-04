import { Alert, Button, Form, Input, type FormInstance } from 'antd';
import { LockKeyhole, Mail } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { sessionApi, useSessionStore, type Credentials } from '@/entities/session';
import { errorMessage } from '@/shared/api';

interface Props {
  form: FormInstance<Credentials>;
  returnTo: string;
  /** Shown above the fields, e.g. "you have signed out". */
  notice?: React.ReactNode;
  /** Lets the page lock other controls (e.g. demo accounts) while signing in. */
  onPendingChange?: (pending: boolean) => void;
}

export function LoginForm({ form, returnTo, notice, onPendingChange }: Props) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const setSession = useSessionStore((s) => s.setSession);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (values: Credentials) => {
    if (pending) return;
    setPending(true);
    onPendingChange?.(true);
    setError(null);
    try {
      const { data } = await sessionApi.login({
        email: values.email.trim().toLowerCase(),
        password: values.password,
      });
      setSession(data);
      navigate(returnTo, { replace: true });
    } catch (err) {
      setError(errorMessage(err));
      form.setFieldValue('password', '');
    } finally {
      setPending(false);
      onPendingChange?.(false);
    }
  };

  return (
    <Form<Credentials>
      form={form}
      layout="vertical"
      requiredMark={false}
      size="large"
      disabled={pending}
      onFinish={(values) => void submit(values)}
      onValuesChange={() => error && setError(null)}
    >
      {error ? (
        <Alert type="error" showIcon message={error} role="alert" style={{ marginBottom: 20 }} />
      ) : (
        notice
      )}
      <Form.Item
        name="email"
        label={t('auth.email')}
        rules={[
          { required: true, whitespace: true, message: t('auth.emailRequired') },
          { type: 'email', message: t('auth.emailInvalid') },
        ]}
      >
        <Input
          prefix={<Mail size={16} aria-hidden />}
          placeholder={t('auth.emailPlaceholder')}
          autoComplete="username"
          inputMode="email"
          autoFocus
        />
      </Form.Item>
      <Form.Item
        name="password"
        label={t('auth.password')}
        rules={[{ required: true, message: t('auth.passwordRequired') }]}
      >
        <Input.Password
          prefix={<LockKeyhole size={16} aria-hidden />}
          placeholder={t('auth.passwordPlaceholder')}
          autoComplete="current-password"
        />
      </Form.Item>
      <Button
        type="primary"
        htmlType="submit"
        block
        loading={pending}
        // the form is disabled while signing in; keep the button looking active so its spinner shows
        disabled={false}
        style={{ height: 48, marginTop: 4 }}
      >
        {t('auth.signIn')}
      </Button>
    </Form>
  );
}
