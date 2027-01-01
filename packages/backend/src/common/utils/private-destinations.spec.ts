import { allowPrivateDestinations } from './private-destinations';
import { validatePublicUrl } from './url-validation';

describe('allowPrivateDestinations', () => {
  const saved = { ...process.env };
  afterEach(() => {
    process.env = { ...saved };
  });

  it('allows private addresses on a self-hosted install by default', () => {
    process.env['MANIFEST_MODE'] = 'selfhosted';
    delete process.env['ALLOW_PRIVATE_PROVIDER_URLS'];
    expect(allowPrivateDestinations()).toBe(true);
  });

  it.each(['false', 'FALSE', ' false ', '0'])('is turned off by %p', (value) => {
    process.env['MANIFEST_MODE'] = 'selfhosted';
    process.env['ALLOW_PRIVATE_PROVIDER_URLS'] = value;
    expect(allowPrivateDestinations()).toBe(false);
  });

  it('cannot be turned on in cloud mode', () => {
    process.env['MANIFEST_MODE'] = 'cloud';
    process.env['ALLOW_PRIVATE_PROVIDER_URLS'] = 'true';
    expect(allowPrivateDestinations()).toBe(false);
  });

  it.each([
    'https://10.43.0.1/v1',
    'https://192.168.1.2:6443',
    'https://127.0.0.1:2099',
    'https://[::ffff:10.43.0.1]/v1',
    'http://10.43.0.1/v1',
  ])('rejects %s once turned off', async (url) => {
    process.env['MANIFEST_MODE'] = 'selfhosted';
    process.env['ALLOW_PRIVATE_PROVIDER_URLS'] = 'false';
    process.env['SKIP_SSRF_VALIDATION'] = 'false';
    await expect(
      validatePublicUrl(url, { allowPrivate: allowPrivateDestinations() }),
    ).rejects.toThrow();
  });
});
