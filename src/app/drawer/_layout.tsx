import { Stack, router, usePathname } from 'expo-router';
import { useMemo, useState } from 'react';
import { PanResponder, View } from 'react-native';

import { BottomNavigation } from '@/components/bottom-navigation';

const drawerRoutes = ['/drawer/home', '/drawer/decks', '/drawer/friends', '/drawer/settings'] as const;

export default function DrawerLayout() {
	const pathname = usePathname();
	const currentIndex = drawerRoutes.indexOf(pathname as (typeof drawerRoutes)[number]);
	const [transitionAnimation, setTransitionAnimation] = useState<'slide_from_left' | 'slide_from_right'>('slide_from_right');

	const panResponder = useMemo(
		() => PanResponder.create({
			onMoveShouldSetPanResponder: (_, gestureState) =>
				currentIndex >= 0 && Math.abs(gestureState.dx) > 20 && Math.abs(gestureState.dx) > Math.abs(gestureState.dy),
			onPanResponderRelease: (_, gestureState) => {
				if (currentIndex < 0 || Math.abs(gestureState.dx) < 60) return;

				const movingForward = gestureState.dx < 0;
				const nextIndex = movingForward ? currentIndex + 1 : currentIndex - 1;
				const nextRoute = drawerRoutes[nextIndex];
				if (!nextRoute) return;

				setTransitionAnimation(movingForward ? 'slide_from_right' : 'slide_from_left');
				requestAnimationFrame(() => router.replace(nextRoute));
			},
		}),
		[currentIndex],
	);

	return <View {...panResponder.panHandlers} style={{ flex: 1 }}>
		<Stack screenOptions={{ animation: transitionAnimation, gestureEnabled: false, headerShown: false }} />
		<BottomNavigation />
	</View>;
}
