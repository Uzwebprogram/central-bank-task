import { App, Button, Form, Input, Skeleton } from 'antd';
import { KeyRound } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useBlocker } from 'react-router-dom';
import { useRoles } from '@/entities/role';
import type { User } from '@/entities/user';
import { errorMessage, isApiError } from '@/shared/api';
import { EMAIL_REGEX, NAME_MAX, NAME_MIN, NAME_REGEX, PASSWORD_REGEX } from '@/shared/contracts';
import { Card, Pill } from '@/shared/ui';
import { generatePassword } from '../model/password';
import { useCreateUser, useUpdateUser } from '../model/use-upsert-user';
import { PasswordStrength } from './PasswordStrength';
import { RolePicker } from './RolePicker';
import styles from './user-form.module.css';

interface FormValues {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  roleIds: number[];
}

interface UserFormProps {
  user?: User;
  /** editing yourself: roles are locked (CANNOT_MODIFY_SELF) */
  isSelf?: boolean;
  onDone: (user: User) => void;
  onCancel: () => void;
  /** renders the action buttons into the page header */
  renderActions: (actions: React.ReactNode) => void;
}

export function UserForm({ user, isSelf = false, onDone, onCancel, renderActions }: UserFormProps) {
  const { t } = useTranslation();
  const { message, modal } = App.useApp();
  const [form] = Form.useForm<FormValues>();
  const roles = useRoles();
  const create = useCreateUser();
  const update = useUpdateUser(user?.id ?? '');
  const [dirty, setDirty] = useState(false);
  const [saved, setSaved] = useState(false);
  const password = Form.useWatch('password', form) ?? '';
  const isEdit = Boolean(user);
  const pending = create.isPending || update.isPending;

  // a ref, not state: onDone navigates in the same tick, before a re-render would update the blocker
  const savedRef = useRef(false);
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      dirty && !savedRef.current && currentLocation.pathname !== nextLocation.pathname,
  );

  useEffect(() => {
    if (blocker.state !== 'blocked') return;
    modal.confirm({
      title: t('userForm.leaveTitle'),
      content: t('userForm.leaveText'),
      okText: t('userForm.leave'),
      okButtonProps: { danger: true },
      cancelText: t('userForm.stay'),
      centered: true,
      onOk: () => blocker.proceed(),
      onCancel: () => blocker.reset(),
    });
  }, [blocker, modal, t]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const submit = async (values: FormValues) => {
    const base = {
      firstName: values.firstName.trim(),
      lastName: values.lastName.trim(),
      email: values.email.trim().toLowerCase(),
    };
    try {
      const result = isEdit
        ? await update.mutateAsync({
            ...base,
            ...(values.password ? { password: values.password } : {}),
            ...(isSelf ? {} : { roleIds: values.roleIds }),
          })
        : await create.mutateAsync({ ...base, password: values.password, roleIds: values.roleIds });
      savedRef.current = true;
      setSaved(true);
      message.success(
        isEdit
          ? t('userForm.updated')
          : t('userForm.created', { name: `${base.firstName} ${base.lastName}` }),
      );
      onDone(result.data);
    } catch (error) {
      if (isApiError(error) && error.details.length) {
        form.setFields(
          error.details.map((d) => ({ name: d.field as keyof FormValues, errors: [d.message] })),
        );
      }
      message.error(errorMessage(error));
    }
  };

  useEffect(() => {
    renderActions(
      <>
        {dirty && !saved && <Pill tone="wt">{t('userForm.unsaved')}</Pill>}
        <Button size="large" onClick={onCancel} disabled={pending}>
          {t('common.cancel')}
        </Button>
        <Button size="large" type="primary" loading={pending} onClick={() => form.submit()}>
          {t('common.save')}
        </Button>
      </>,
    );
  }, [dirty, saved, pending, form, onCancel, renderActions, t]);

  const nameRules = (requiredKey: 'firstNameRequired' | 'lastNameRequired') => [
    { required: true, whitespace: true, message: t(`validation.${requiredKey}`) },
    { min: NAME_MIN, max: NAME_MAX, message: t('validation.nameLength') },
    { pattern: NAME_REGEX, message: t('validation.namePattern') },
  ];

  return (
    <Form<FormValues>
      form={form}
      layout="vertical"
      requiredMark
      size="large"
      onFinish={submit}
      onValuesChange={() => setDirty(true)}
      initialValues={{
        firstName: user?.firstName ?? '',
        lastName: user?.lastName ?? '',
        email: user?.email ?? '',
        password: '',
        roleIds: user?.roles.map((r) => r.id) ?? [],
      }}
      className={styles.grid}
    >
      <Card className={styles.section}>
        <span className={styles.sectionTitle}>{t('userForm.personal')}</span>
        <span className={styles.sectionHint}>{t('userForm.personalHint')}</span>
        <div className={styles.two}>
          <Form.Item
            name="firstName"
            label={t('userForm.firstName')}
            rules={nameRules('firstNameRequired')}
          >
            <Input placeholder={t('userForm.firstNamePh')} autoComplete="given-name" />
          </Form.Item>
          <Form.Item
            name="lastName"
            label={t('userForm.lastName')}
            rules={nameRules('lastNameRequired')}
          >
            <Input placeholder={t('userForm.lastNamePh')} autoComplete="family-name" />
          </Form.Item>
        </div>
        <Form.Item
          name="email"
          label={t('userForm.email')}
          rules={[
            { required: true, whitespace: true, message: t('validation.emailRequired') },
            { pattern: EMAIL_REGEX, message: t('validation.emailPattern') },
          ]}
        >
          <Input type="email" placeholder={t('userForm.emailPh')} autoComplete="off" />
        </Form.Item>
        <Form.Item
          name="password"
          label={
            <span className={styles.labelRow}>
              {isEdit ? t('userForm.newPassword') : t('userForm.password')}
            </span>
          }
          required={!isEdit}
          rules={[
            { required: !isEdit, message: t('validation.passwordRequired') },
            { pattern: PASSWORD_REGEX, message: t('validation.passwordPattern') },
          ]}
          extra={
            <Button
              type="link"
              size="small"
              icon={<KeyRound size={14} aria-hidden />}
              style={{ padding: 0, marginTop: 6 }}
              onClick={() => {
                form.setFieldValue('password', generatePassword());
                void form.validateFields(['password']);
                setDirty(true);
              }}
            >
              {t('userForm.generate')}
            </Button>
          }
        >
          <Input.Password placeholder={t('userForm.passwordPh')} autoComplete="new-password" />
        </Form.Item>
        <PasswordStrength password={password} />
      </Card>

      <Card className={styles.section}>
        <span className={styles.sectionTitle}>{t('userForm.rolesTitle')}</span>
        <span className={styles.sectionHint}>{t('userForm.rolesHint')}</span>
        {isSelf && (
          <Pill tone="wt" className={styles.selfWarning}>
            {t('userForm.selfRoles')}
          </Pill>
        )}
        {roles.isLoading ? (
          <Skeleton active paragraph={{ rows: 5 }} />
        ) : (
          <Form.Item
            name="roleIds"
            rules={
              isSelf ? [] : [{ type: 'array', min: 1, message: t('validation.rolesRequired') }]
            }
            style={{ marginBottom: 0 }}
          >
            <RolePicker roles={roles.data ?? []} disabled={isSelf} />
          </Form.Item>
        )}
      </Card>
    </Form>
  );
}
