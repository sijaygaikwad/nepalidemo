import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  Alert,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { useHistory } from '../contexts/HistoryContext';

// Import components
import SessionCard from '../components/SessionCard';
import SearchBar from '../components/SearchBar';
import EmptyState from '../components/EmptyState';
import LoadingSpinner from '../components/LoadingSpinner';

const HistoryScreen = () => {
  const theme = useTheme();
  const navigation = useNavigation();
  const {
    filteredSessions,
    searchQuery,
    setSearchQuery,
    isLoading,
    deleteSession,
    exportSession,
    clearAllHistory,
    loadHistory,
  } = useHistory();

  const [refreshing, setRefreshing] = useState(false);
  const [selectedSession, setSelectedSession] = useState(null);

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadHistory();
    setRefreshing(false);
  };

  const handleSessionPress = (session) => {
    navigation.navigate('SmartEditor', { sessionId: session.id });
  };

  const handleSessionLongPress = (session) => {
    setSelectedSession(session);
    showSessionOptions(session);
  };

  const showSessionOptions = (session) => {
    Alert.alert(
      'Session Options',
      `Session: ${session.id}`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Export TXT',
          onPress: () => exportSession(session.id, 'txt'),
        },
        {
          text: 'Export PDF',
          onPress: () => exportSession(session.id, 'pdf'),
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deleteSession(session.id),
        },
      ]
    );
  };

  const handleClearAllHistory = () => {
    Alert.alert(
      'Clear All History',
      'Are you sure you want to delete all sessions? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: clearAllHistory,
        },
      ]
    );
  };

  const renderHeader = () => (
    <View style={[styles.header, { backgroundColor: theme.colors.surface }]}>
      <View style={styles.headerTop}>
        <Text style={[styles.headerTitle, { color: theme.colors.text }]}>
          Session History
        </Text>
        {filteredSessions.length > 0 && (
          <TouchableOpacity
            style={[styles.clearAllButton, { backgroundColor: theme.colors.error }]}
            onPress={handleClearAllHistory}
          >
            <Text style={styles.clearAllButtonText}>Clear All</Text>
          </TouchableOpacity>
        )}
      </View>
      
      <SearchBar
        value={searchQuery}
        onChangeText={setSearchQuery}
        placeholder="Search sessions and transcripts..."
        style={styles.searchBar}
      />
    </View>
  );

  const renderSessionItem = ({ item }) => (
    <SessionCard
      session={item}
      onPress={() => handleSessionPress(item)}
      onLongPress={() => handleSessionLongPress(item)}
      style={styles.sessionCard}
    />
  );

  const renderEmptyState = () => (
    <EmptyState
      icon="📚"
      title="No Sessions Found"
      subtitle={searchQuery ? 'Try adjusting your search terms' : 'Start your first transcription session'}
      actionText={searchQuery ? 'Clear Search' : 'Start Session'}
      onAction={() => {
        if (searchQuery) {
          setSearchQuery('');
        } else {
          navigation.navigate('Home');
        }
      }}
    />
  );

  const renderFooter = () => {
    if (filteredSessions.length === 0) return null;
    
    return (
      <View style={styles.footer}>
        <Text style={[styles.footerText, { color: theme.colors.textSecondary }]}>
          {filteredSessions.length} session{filteredSessions.length !== 1 ? 's' : ''} found
        </Text>
        <Text style={[styles.footerSubtext, { color: theme.colors.textLight }]}>
          Long press a session for more options
        </Text>
      </View>
    );
  };

  if (isLoading && !refreshing) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <LoadingSpinner message="Loading sessions..." />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {renderHeader()}
      
      <FlatList
        data={filteredSessions}
        renderItem={renderSessionItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[theme.colors.primary]}
            tintColor={theme.colors.primary}
          />
        }
        ListEmptyComponent={renderEmptyState}
        ListFooterComponent={renderFooter}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
  },
  clearAllButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  clearAllButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '500',
  },
  searchBar: {
    marginBottom: 0,
  },
  listContainer: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    flexGrow: 1,
  },
  sessionCard: {
    marginBottom: 12,
  },
  separator: {
    height: 12,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  footerText: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 4,
  },
  footerSubtext: {
    fontSize: 12,
  },
});

export default HistoryScreen;
