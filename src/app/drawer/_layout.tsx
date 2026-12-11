import { Stack, router, usePathname } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, PanResponder, Platform, StyleSheet, View } from 'react-native';

import { BottomNavigation } from '@/components/bottom-navigation';

const drawerRoutes = ['/drawer/home', '/drawer/decks', '/drawer/friends', '/drawer/settings'] as const;

export default function DrawerLayout() {
	const pathname = usePathname();
	const currentIndex = drawerRoutes.indexOf(pathname as (typeof drawerRoutes)[number]);
	const [transitionAnimation, setTransitionAnimation] = useState<'slide_from_left' | 'slide_from_right'>('slide_from_right');
	const previousPathname = useRef(pathname);
	const [translateX] = useState(() => new Animated.Value(0));

	useEffect(() => {
		if (previousPathname.current === pathname) return;
		previousPathname.current = pathname;
		if (Platform.OS !== 'web') return;

		translateX.setValue(transitionAnimation === 'slide_from_left' ? -32 : 32);
		Animated.timing(translateX, {
			toValue: 0,
			duration: 220,
			easing: Easing.out(Easing.cubic),
			useNativeDriver: false,
		}).start();
	}, [pathname, transitionAnimation, translateX]);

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
		<Animated.View style={[
			styles.stack,
			Platform.OS === 'web' && {
				opacity: translateX.interpolate({
					inputRange: [-32, 0, 32],
					outputRange: [0.85, 1, 0.85],
				}),
				transform: [{ translateX }],
			},
		]}>
			<Stack screenOptions={{ animation: transitionAnimation, gestureEnabled: false, headerShown: false }} />
		</Animated.View>
		<BottomNavigation />
	</View>;
}

const styles = StyleSheet.create({
	stack: { flex: 1 },
});
