import { Spin } from 'antd';

export function FullPageSpinner() {
  return (
    <div style={{ height: '100%', flex: 1, display: 'grid', placeItems: 'center' }}>
      <Spin size="large" aria-label="Loading" />
    </div>
  );
}
