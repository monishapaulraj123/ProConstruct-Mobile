import React from 'react';
import {
  ScreenContainer,
  AppHeader,
  PlaceholderScreen,
} from '../../components';
import { useAuth } from '../../context/AuthContext';
import { getRoleDisplayLabel } from '../../utils/roleUtils';
import { MOCK_NOTIFICATIONS } from '../../data';

export default function ModulePlaceholderScreen({ route, navigation }) {
  const { role } = useAuth();

  const {
    title = 'Module Preview',
    subtitle = 'Scheduled for Stage 3+',
    description,
    iconName = 'construct-outline',
    plannedFeatures = [],
    endpointHint,
  } = route?.params || {};

  const roleLabel = getRoleDisplayLabel(role);
  const unreadCount = (MOCK_NOTIFICATIONS[role] || []).filter(
    (n) => n.unread
  ).length;

  return (
    <ScreenContainer
      header={
        <AppHeader
          title={title}
          subtitle={roleLabel}
          notificationCount={unreadCount}
          onNotificationPress={() => navigation.navigate('Notifications')}
        />
      }
    >
      <PlaceholderScreen
        title={title}
        subtitle={subtitle}
        description={description}
        iconName={iconName}
        roleLabel={roleLabel}
        plannedFeatures={plannedFeatures}
        endpointHint={endpointHint}
        actionLabel="Return to Home Dashboard"
        onActionPress={() => navigation.navigate('Home')}
      />
    </ScreenContainer>
  );
}
