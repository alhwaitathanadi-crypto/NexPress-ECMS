import React, { useState, useEffect } from 'react';
import { 
  View, Text, StyleSheet, FlatList, 
  Image, TouchableOpacity, Modal, 
  Dimensions, ActivityIndicator, SafeAreaView
} from 'react-native';
import { X, CheckCircle } from 'lucide-react-native';
import { colors } from '../theme/colors';
import api from '../services/api';

const { width } = Dimensions.get('window');
const COLUMN_COUNT = 3;
const ITEM_SIZE = (width - 60) / COLUMN_COUNT;

interface MediaAsset {
  id: string;
  url: string;
  filename: string;
}

interface Props {
  visible: boolean;
  onClose: () => void;
  onSelect: (url: string) => void;
}

const MediaLibraryPicker = ({ visible, onClose, onSelect }: Props) => {
  const [assets, setAssets] = useState<MediaAsset[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const fetchAssets = async () => {
    setLoading(true);
    try {
      const res = await api.get('/media');
      setAssets(res.data);
    } catch (err) {
      console.error('Fetch media error', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (visible) {
      fetchAssets();
    }
  }, [visible]);

  const handleConfirm = () => {
    const selected = assets.find(a => a.id === selectedId);
    if (selected) {
      onSelect(selected.url);
      onClose();
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent={false}>
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <X size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={styles.title}>مكتبة الوسائط</Text>
          <TouchableOpacity 
            onPress={handleConfirm} 
            disabled={!selectedId}
            style={[styles.confirmButton, !selectedId && { opacity: 0.5 }]}
          >
            <Text style={styles.confirmText}>اختيار</Text>
          </TouchableOpacity>
        </View>

        {loading ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        ) : (
          <FlatList
            data={assets}
            keyExtractor={(item) => item.id}
            numColumns={COLUMN_COUNT}
            contentContainerStyle={styles.list}
            renderItem={({ item }) => (
              <TouchableOpacity 
                style={[styles.item, selectedId === item.id && styles.itemSelected]}
                onPress={() => setSelectedId(item.id)}
                activeOpacity={0.8}
              >
                <Image source={{ uri: item.url }} style={styles.image} />
                {selectedId === item.id && (
                  <View style={styles.overlay}>
                    <CheckCircle size={24} color={colors.primary} fill="#fff" />
                  </View>
                )}
              </TouchableOpacity>
            )}
            ListEmptyComponent={
              <View style={styles.center}>
                <Text style={styles.emptyText}>لا توجد صور في المكتبة</Text>
              </View>
            }
          />
        )}
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
  },
  closeButton: {
    padding: 4,
  },
  confirmButton: {
    paddingVertical: 6,
    paddingHorizontal: 16,
    backgroundColor: colors.primary,
    borderRadius: 8,
  },
  confirmText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  list: {
    padding: 10,
    gap: 10,
  },
  item: {
    width: ITEM_SIZE,
    height: ITEM_SIZE,
    margin: 5,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  itemSelected: {
    borderColor: colors.primary,
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(99, 102, 241, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    color: colors.textMuted,
    fontSize: 14,
  },
});

export default MediaLibraryPicker;
