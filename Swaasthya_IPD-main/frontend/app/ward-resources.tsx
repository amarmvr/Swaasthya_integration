import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  StatusBar,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, FONT_SIZE, SHADOWS, BORDER_RADIUS } from '../src/constants/theme';
import { Header } from '../src/components/Header';
import { useIPDStore } from '../src/store/ipdStore';
import { WardResource } from '../src/constants/data';

export default function WardResourcesScreen() {
  const insets = useSafeAreaInsets();
  const { wardResources } = useIPDStore();

  const getCategoryIcon = (category: WardResource['category']) => {
    switch (category) {
      case 'Equipment': return 'hardware-chip';
      case 'Oxygen': return 'cloud';
      case 'Ventilator': return 'fitness';
      case 'Staff': return 'people';
      default: return 'cube';
    }
  };

  const getCategoryColor = (category: WardResource['category']) => {
    switch (category) {
      case 'Equipment': return COLORS.primary;
      case 'Oxygen': return '#0097A7';
      case 'Ventilator': return '#7B1FA2';
      case 'Staff': return '#F57C00';
      default: return COLORS.gray;
    }
  };

  const getStatusColor = (status: WardResource['status']) => {
    switch (status) {
      case 'Available': return COLORS.success;
      case 'Limited': return COLORS.warning;
      case 'Critical': return COLORS.critical;
      default: return COLORS.gray;
    }
  };

  const groupedResources = wardResources.reduce((acc, resource) => {
    if (!acc[resource.category]) {
      acc[resource.category] = [];
    }
    acc[resource.category].push(resource);
    return acc;
  }, {} as Record<WardResource['category'], WardResource[]>);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />
      <Header title="Ward Resources" showBack showNotification={false} showProfile={false} />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + SPACING.xl }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Summary Cards */}
        <View style={styles.summaryRow}>
          <View style={[styles.summaryCard, SHADOWS.sm, { backgroundColor: '#E8F5E9' }]}>
            <Ionicons name="checkmark-circle" size={24} color={COLORS.success} />
            <Text style={[styles.summaryValue, { color: COLORS.success }]}>
              {wardResources.filter(r => r.status === 'Available').length}
            </Text>
            <Text style={styles.summaryLabel}>Available</Text>
          </View>
          <View style={[styles.summaryCard, SHADOWS.sm, { backgroundColor: '#FFF3E0' }]}>
            <Ionicons name="alert-circle" size={24} color={COLORS.warning} />
            <Text style={[styles.summaryValue, { color: COLORS.warning }]}>
              {wardResources.filter(r => r.status === 'Limited').length}
            </Text>
            <Text style={styles.summaryLabel}>Limited</Text>
          </View>
          <View style={[styles.summaryCard, SHADOWS.sm, { backgroundColor: '#FFEBEE' }]}>
            <Ionicons name="warning" size={24} color={COLORS.critical} />
            <Text style={[styles.summaryValue, { color: COLORS.critical }]}>
              {wardResources.filter(r => r.status === 'Critical').length}
            </Text>
            <Text style={styles.summaryLabel}>Critical</Text>
          </View>
        </View>

        {/* Resource Categories */}
        {(Object.keys(groupedResources) as WardResource['category'][]).map((category) => (
          <View key={category} style={[styles.categoryCard, SHADOWS.md]}>
            <View style={styles.categoryHeader}>
              <View style={[styles.categoryIcon, { backgroundColor: `${getCategoryColor(category)}15` }]}>
                <Ionicons name={getCategoryIcon(category) as any} size={24} color={getCategoryColor(category)} />
              </View>
              <Text style={styles.categoryTitle}>{category}</Text>
            </View>

            {groupedResources[category].map((resource) => (
              <View key={resource.id} style={styles.resourceItem}>
                <View style={styles.resourceInfo}>
                  <Text style={styles.resourceName}>{resource.name}</Text>
                  <View style={styles.resourceStats}>
                    <Text style={styles.resourceAvailable}>{resource.available}</Text>
                    <Text style={styles.resourceTotal}>/ {resource.total} available</Text>
                  </View>
                </View>
                <View style={styles.resourceRight}>
                  <View style={[
                    styles.statusBadge,
                    { backgroundColor: `${getStatusColor(resource.status)}15` }
                  ]}>
                    <View style={[
                      styles.statusDot,
                      { backgroundColor: getStatusColor(resource.status) }
                    ]} />
                    <Text style={[
                      styles.statusText,
                      { color: getStatusColor(resource.status) }
                    ]}>
                      {resource.status}
                    </Text>
                  </View>
                  {/* Progress Bar */}
                  <View style={styles.progressBar}>
                    <View
                      style={[
                        styles.progressFill,
                        {
                          width: `${(resource.available / resource.total) * 100}%`,
                          backgroundColor: getStatusColor(resource.status),
                        },
                      ]}
                    />
                  </View>
                </View>
              </View>
            ))}
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: SPACING.md,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  summaryCard: {
    flex: 1,
    alignItems: 'center',
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    marginHorizontal: SPACING.xs,
  },
  summaryValue: {
    fontSize: FONT_SIZE.xxl,
    fontWeight: '700',
    marginTop: SPACING.xs,
  },
  summaryLabel: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.gray,
    marginTop: SPACING.xs,
  },
  categoryCard: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
    paddingBottom: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.lightGray,
  },
  categoryIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.sm,
  },
  categoryTitle: {
    fontSize: FONT_SIZE.lg,
    fontWeight: '600',
    color: COLORS.darkGray,
  },
  resourceItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.lightGray,
  },
  resourceInfo: {
    flex: 1,
  },
  resourceName: {
    fontSize: FONT_SIZE.md,
    color: COLORS.darkGray,
    fontWeight: '500',
  },
  resourceStats: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginTop: 2,
  },
  resourceAvailable: {
    fontSize: FONT_SIZE.lg,
    fontWeight: '600',
    color: COLORS.darkGray,
  },
  resourceTotal: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.gray,
    marginLeft: SPACING.xs,
  },
  resourceRight: {
    alignItems: 'flex-end',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.full,
    marginBottom: SPACING.xs,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: SPACING.xs,
  },
  statusText: {
    fontSize: FONT_SIZE.xs,
    fontWeight: '500',
  },
  progressBar: {
    width: 80,
    height: 4,
    backgroundColor: COLORS.lightGray,
    borderRadius: 2,
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
});
