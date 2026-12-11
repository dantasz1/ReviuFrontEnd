import { Image } from 'expo-image';
import { StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';

type AvatarProps = {
	name: string;
	profileImageUrl?: string | null;
	backgroundColor?: string;
	style?: StyleProp<ViewStyle>;
	textStyle?: StyleProp<TextStyle>;
};

export function Avatar({ name, profileImageUrl, backgroundColor = '#D9D9D9', style, textStyle }: AvatarProps) {
	const initial = name.trim().charAt(0).toUpperCase();

	return (
		<View style={[styles.avatar, { backgroundColor }, style]}>
			{profileImageUrl ? (
				<Image contentFit="cover" source={{ uri: profileImageUrl }} style={StyleSheet.absoluteFill} />
			) : (
				<Text style={textStyle}>{initial}</Text>
			)}
		</View>
	);
}

const styles = StyleSheet.create({
	avatar: { alignItems: 'center', borderRadius: 9999, justifyContent: 'center', overflow: 'hidden' },
});