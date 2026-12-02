import { NativeTabs } from 'expo-router/native-tabs';

export default function TabsLayout() {
  return (
    <NativeTabs
      backgroundColor="#121212"
      indicatorColor="#1E1E22"
      labelStyle={{ selected: { color: '#F59E0B' } }}>
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>Deals</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf="takeoutbag.and.cup.and.straw.fill"
          src={require('@/assets/images/tabIcons/home.png')}
          renderingMode="template"
        />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="settings">
        <NativeTabs.Trigger.Label>Settings</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf="gearshape.fill"
          src={require('@/assets/images/tabIcons/explore.png')}
          renderingMode="template"
        />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
