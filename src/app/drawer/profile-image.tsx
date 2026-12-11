import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAppViewport } from '@/hooks/use-app-viewport';
import { setProfileImage } from '../../../services/user';

const colors = {
	ink: '#151515',
	background: '#FFFFFF',
	lilac: '#F0E7FF',
	menu: '#4C69D0',
	menuShadow: '#2E45A3',
	danger: '#B91B5A',
};

export default function ProfileImageScreen() {
	const insets = useSafeAreaInsets();
	const { height: screenH, width: screenW } = useAppViewport();
	const [selectedAsset, setSelectedAsset] = useState<ImagePicker.ImagePickerAsset | null>(null);
	const [sending, setSending] = useState(false);
	const [error, setError] = useState('');
	const curveSize = 1400;

	const goBack = () => {
		if (router.canGoBack()) {
			router.back();
		} else {
			router.replace('/drawer/profile');
		}
	};

	const chooseImage = async () => {
		if (sending) return;

		setError('');
		try {
			const result = await ImagePicker.launchImageLibraryAsync({
				mediaTypes: ['images'],
				allowsEditing: true,
				aspect: [1, 1],
				quality: 0.85,
			});

			if (!result.canceled) setSelectedAsset(result.assets[0]);
		} catch (e) {
			setError(e instanceof Error ? e.message : 'Não foi possível abrir suas imagens.');
		}
	};

	const saveImage = async () => {
		if (!selectedAsset || sending) return;

		setError('');
		setSending(true);
		try {
			const extension = selectedAsset.mimeType?.split('/')[1] || 'jpg';
			await setProfileImage({
				uri: selectedAsset.uri,
				name: selectedAsset.fileName || `profile-image.${extension}`,
				mimeType: selectedAsset.mimeType ?? 'image/jpeg',
				size: selectedAsset.fileSize,
				blob: selectedAsset.file,
			});
			goBack();
		} catch (e) {
			setError(e instanceof Error ? e.message : 'Não foi possível atualizar sua foto de perfil.');
		} finally {
			setSending(false);
		}
	};

	return (
		<View style={styles.screen}>
			<View
				pointerEvents="none"
				style={[
					styles.backgroundCurve,
					{
						borderRadius: curveSize / 2,
						height: curveSize,
						left: screenW * 0.1 - curveSize / 2,
						top: screenH * 0.77 - curveSize,
						width: curveSize,
					},
				]}
			/>

			<ScrollView
				bounces={false}
				contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 110 }]}
				showsVerticalScrollIndicator={false}
			>
				<View style={[styles.topRow, { paddingTop: Math.max(insets.top, 10) }]}>
					<Pressable
						accessibilityLabel="Voltar ao perfil"
						accessibilityRole="button"
						hitSlop={8}
						onPress={goBack}
						style={styles.backButton}
					>
						<Image contentFit="contain" source={require('@/assets/images/Left.svg')} style={styles.backIcon} />
					</Pressable>
				</View>

				<Text style={styles.title}>Foto do perfil</Text>
				<Text style={styles.description}>Escolha uma imagem para usar como foto de perfil.</Text>

				<Pressable
					accessibilityLabel={selectedAsset ? 'Escolher outra imagem' : 'Selecionar imagem'}
					accessibilityRole="button"
					disabled={sending}
					onPress={chooseImage}
					style={({ pressed }) => [styles.preview, pressed && styles.pressed]}
				>
					{selectedAsset ? (
						<Image contentFit="cover" source={{ uri: selectedAsset.uri }} style={styles.previewImage} />
					) : (
						<>
							<Text style={styles.placeholderIcon}>＋</Text>
							<Text style={styles.placeholderText}>Toque para selecionar uma imagem</Text>
						</>
					)}
				</Pressable>

				<Pressable
					accessibilityRole="button"
					disabled={!selectedAsset || sending}
					onPress={saveImage}
					style={({ pressed }) => [
						styles.saveButton,
						(!selectedAsset || sending) && styles.disabled,
						pressed && styles.pressed,
					]}
				>
					{sending ? (
						<ActivityIndicator color="#FFFFFF" />
					) : (
						<Text style={styles.saveText}>Salvar foto</Text>
					)}
				</Pressable>

				{error ? <Text accessibilityRole="alert" style={styles.errorText}>{error}</Text> : null}
			</ScrollView>
		</View>
	);
}

const styles = StyleSheet.create({
	screen: { backgroundColor: colors.background, flex: 1, overflow: 'hidden' },
	backgroundCurve: { backgroundColor: colors.lilac, position: 'absolute' },
	content: { flexGrow: 1, paddingHorizontal: 24, paddingTop: 14 },
	topRow: { alignItems: 'center', flexDirection: 'row', marginTop: 12 },
	backButton: { alignItems: 'center', height: 41, justifyContent: 'center', marginLeft: -8, width: 40 },
	backIcon: { height: 41, width: 40 },
	title: { color: colors.ink, fontSize: 30, fontWeight: '900', marginTop: 14 },
	description: { color: '#5A5A66', fontSize: 15, marginTop: 8 },
	preview: {
		alignItems: 'center',
		alignSelf: 'center',
		backgroundColor: '#F7F5FB',
		borderColor: '#D9D3E5',
		borderRadius: 16,
		borderStyle: 'dashed',
		borderWidth: 2,
		height: 260,
		justifyContent: 'center',
		marginTop: 32,
		overflow: 'hidden',
		width: 260,
	},
	previewImage: { height: '100%', width: '100%' },
	placeholderIcon: { color: colors.menu, fontSize: 48, fontWeight: '300' },
	placeholderText: { color: '#5A5A66', fontSize: 14, marginHorizontal: 24, marginTop: 8, textAlign: 'center' },
	saveButton: {
		alignItems: 'center',
		backgroundColor: colors.menu,
		borderRadius: 10,
		elevation: 4,
		height: 52,
		justifyContent: 'center',
		marginTop: 28,
		shadowColor: colors.menuShadow,
		shadowOffset: { height: 3, width: 0 },
		shadowOpacity: 0.35,
		shadowRadius: 3,
	},
	saveText: { color: '#FFFFFF', fontSize: 16, fontWeight: '800' },
	errorText: { color: colors.danger, fontSize: 14, marginTop: 12, textAlign: 'center' },
	disabled: { opacity: 0.5 },
	pressed: { opacity: 0.75 },
});
