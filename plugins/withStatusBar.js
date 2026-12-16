// Config plugin: tmavší šedý stavový řádek se světlými ikonami
// (společný vzhled aplikací se Samem, požadavek Jiřího 16. 12. 2026).
const { withAndroidStyles } = require('@expo/config-plugins');

function withStatusBar(config) {
  return withAndroidStyles(config, (cfg) => {
    const styles = cfg.modResults.resources.style;
    const appTheme = styles.find((s) => s.$.name === 'AppTheme');
    if (!appTheme) return cfg;
    if (!appTheme.item) appTheme.item = [];
    const setItem = (name, value) => {
      const existing = appTheme.item.find((i) => i.$.name === name);
      if (existing) existing._ = value;
      else appTheme.item.push({ $: { name }, _: value });
    };
    setItem('android:statusBarColor', '#3F454A');
    setItem('android:windowLightStatusBar', 'false');
    return cfg;
  });
}

module.exports = withStatusBar;
