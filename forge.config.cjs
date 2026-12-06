module.exports = {
  packagerConfig: {
    asar: true,
    extraResource: ['assets/mac-media-key-helper'],
    appBundleId: 'studio.fifine.d6',
    executableName: 'fifine-d6-studio',
    ignore: [/^\/work\//, /^\/outputs\//, /^\/out($|\/)/, /^\/\.github($|\/)/, /^\/run_local\.py$/, /^\/requirements\.txt$/]
  },
  makers: [
    { name: '@electron-forge/maker-dmg', platforms: ['darwin'], config: { format: 'ULFO' } },
    { name: '@electron-forge/maker-squirrel', platforms: ['win32'], config: { name: 'FifineD6Studio' } },
    { name: '@electron-forge/maker-zip', platforms: ['darwin', 'win32'] }
  ]
};
