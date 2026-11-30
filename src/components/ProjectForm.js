import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Switch,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import CustomTextInput from './CustomTextInput';
import PrimaryButton from './PrimaryButton';
import SecondaryButton from './SecondaryButton';
import ProgressIndicator from './ProgressIndicator';
import ProjectDropdown from './ProjectDropdown';
import ProjectDatePicker from './ProjectDatePicker';
import ProjectFormSection from './ProjectFormSection';
import { colors, radius, spacing, typography } from '../theme';
import {
  ALLOWED_AREA_UNITS,
  ALLOWED_PROJECT_STATUSES,
} from '../utils/projectFormValidators';
import {
  API_BASE_URL,
  getApiEnvironmentLabel,
  isProductionEnvironment,
} from '../config/apiConfig';

const PROJECT_STATUS_OPTIONS = ALLOWED_PROJECT_STATUSES.map((status) => ({
  id: status,
  value: status,
  label: status,
}));

export default function ProjectForm({
  mode = 'create',
  values,
  errors = {},
  onChangeField,
  onSelectMasterOption,
  masterData = {},
  masterLoading = false,
  onRetryMasterData,
  submitError = '',
  submitErrorDetails = [],
  submitting = false,
  onSubmit,
  onCancel,
}) {
  const isEdit = mode === 'edit';
  const showProductionBlockNotice =
    isProductionEnvironment() &&
    process.env.EXPO_PUBLIC_ALLOW_PRODUCTION_WRITES !== 'true';

  const hasAnyMasterError = Boolean(
    masterData?.clients?.error ||
      masterData?.constructionTypes?.error ||
      masterData?.constructionStages?.error ||
      masterData?.supervisors?.error
  );

  const progressNumeric = Number(values.overall_progress_percentage);
  const previewProgress = Number.isFinite(progressNumeric)
    ? Math.max(0, Math.min(100, Math.round(progressNumeric)))
    : 0;

  const availableUnits = React.useMemo(() => {
    const currentUnit = (values.unit || '').trim();
    if (currentUnit && !ALLOWED_AREA_UNITS.includes(currentUnit)) {
      return [...ALLOWED_AREA_UNITS, currentUnit];
    }
    return ALLOWED_AREA_UNITS;
  }, [values.unit]);

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {showProductionBlockNotice ? (
          <View style={styles.warningBanner}>
            <Ionicons
              name="shield-outline"
              size={20}
              color={colors.warningDark}
            />
            <View style={styles.bannerTextCol}>
              <Text style={styles.warningTitle}>
                Production Write Safety Guard Active
              </Text>
              <Text style={styles.warningBody}>
                Connected to {getApiEnvironmentLabel()} ({API_BASE_URL}). Stage 6
                create/edit writes require the Stage 5 secured backend. Point{' '}
                EXPO_PUBLIC_API_BASE_URL in .env to your local Stage 5 server
                (for example http://10.0.2.2:5000/api) to save changes.
              </Text>
            </View>
          </View>
        ) : null}

        {hasAnyMasterError ? (
          <View style={styles.masterErrorBanner}>
            <View style={styles.bannerTextCol}>
              <Text style={styles.masterErrorTitle}>
                Some dropdown lists could not load
              </Text>
              <Text style={styles.masterErrorBody}>
                Check your connection or backend availability and tap Retry.
              </Text>
            </View>
            {onRetryMasterData ? (
              <TouchableOpacity
                style={styles.retryPill}
                onPress={onRetryMasterData}
                disabled={masterLoading}
              >
                <Ionicons
                  name="refresh-outline"
                  size={15}
                  color={colors.primaryDark}
                />
                <Text style={styles.retryPillText}>Retry</Text>
              </TouchableOpacity>
            ) : null}
          </View>
        ) : null}

        {submitError ? (
          <View style={styles.errorBanner}>
            <Ionicons name="alert-circle" size={20} color={colors.error} />
            <View style={styles.bannerTextCol}>
              <Text style={styles.errorTitle}>{submitError}</Text>
              {Array.isArray(submitErrorDetails) &&
              submitErrorDetails.length > 0 ? (
                <View style={styles.errorDetailsList}>
                  {submitErrorDetails.map((detail, idx) => (
                    <Text key={`${detail}-${idx}`} style={styles.errorDetailItem}>
                      • {detail}
                    </Text>
                  ))}
                </View>
              ) : null}
            </View>
          </View>
        ) : null}

        <ProjectFormSection
          title="Basic Information"
          subtitle="Core identity and active status of the project"
          iconName="business-outline"
        >
          <CustomTextInput
            label="Project Name *"
            value={values.project_name}
            onChangeText={(text) => onChangeField('project_name', text)}
            placeholder="e.g. Emerald Residency Phase 2"
            leftIconName="document-text-outline"
            autoCapitalize="words"
            editable={!submitting}
            error={errors.project_name}
          />

          <CustomTextInput
            label={isEdit ? 'Project Code *' : 'Project Code (Optional)'}
            value={values.project_code}
            onChangeText={(text) => onChangeField('project_code', text)}
            placeholder="Leave blank to auto-generate (PRJ-YYYY-XXXX)"
            leftIconName="barcode-outline"
            autoCapitalize="characters"
            editable={!submitting}
            error={errors.project_code}
            helperText={
              isEdit
                ? 'Must remain unique across all projects.'
                : 'Auto-generated by the server if left blank.'
            }
          />

          <CustomTextInput
            label="Project Type"
            value={values.project_type_name}
            onChangeText={(text) => onChangeField('project_type_name', text)}
            placeholder="e.g. Residential Villa, Commercial Tower"
            leftIconName="layers-outline"
            autoCapitalize="words"
            editable={!submitting}
            error={errors.project_type_name}
          />

          <View style={styles.switchRow}>
            <View style={styles.switchTextCol}>
              <Text style={styles.switchLabel}>Active Project Record</Text>
              <Text style={styles.switchSub}>
                {values.status
                  ? 'Visible in Active project filters'
                  : 'Marked as Inactive in project archive'}
              </Text>
            </View>
            <Switch
              value={Boolean(values.status)}
              onValueChange={(val) => onChangeField('status', val)}
              disabled={submitting}
              trackColor={{
                false: colors.borderStrong,
                true: colors.primarySoft,
              }}
              thumbColor={values.status ? colors.primary : colors.neutral}
            />
          </View>
        </ProjectFormSection>

        <ProjectFormSection
          title="Client & Supervision"
          subtitle="Assign client account and site supervisor from master records"
          iconName="people-outline"
        >
          <ProjectDropdown
            label="Client"
            placeholder="Select a client"
            value={values.client_id}
            selectedLabel={values.client_name}
            options={masterData?.clients?.items || []}
            loading={masterLoading}
            error={masterData?.clients?.error?.message || ''}
            validationError={errors.client_name}
            onRetry={onRetryMasterData}
            emptyMessage="No active clients found."
            leftIconName="briefcase-outline"
            disabled={submitting}
            onSelect={(option) =>
              onSelectMasterOption('client_id', 'client_name', option)
            }
          />

          <ProjectDropdown
            label="Site Supervisor"
            placeholder="Select a supervisor"
            value={values.supervisor_id}
            selectedLabel={values.supervisor_name}
            options={masterData?.supervisors?.items || []}
            loading={masterLoading}
            error={masterData?.supervisors?.error?.message || ''}
            validationError={errors.supervisor_name}
            onRetry={onRetryMasterData}
            emptyMessage="No active supervisors found."
            leftIconName="person-outline"
            disabled={submitting}
            onSelect={(option) =>
              onSelectMasterOption('supervisor_id', 'supervisor_name', option)
            }
          />
        </ProjectFormSection>

        <ProjectFormSection
          title="Construction & Progress"
          subtitle="Type, stage, lifecycle status, and completion progress"
          iconName="construct-outline"
        >
          <ProjectDropdown
            label="Construction Type"
            placeholder="Select construction type"
            value={values.construction_type_id}
            selectedLabel={values.construction_type_name}
            options={masterData?.constructionTypes?.items || []}
            loading={masterLoading}
            error={masterData?.constructionTypes?.error?.message || ''}
            validationError={errors.construction_type_name}
            onRetry={onRetryMasterData}
            emptyMessage="No active construction types found."
            leftIconName="hammer-outline"
            disabled={submitting}
            onSelect={(option) =>
              onSelectMasterOption(
                'construction_type_id',
                'construction_type_name',
                option
              )
            }
          />

          <ProjectDropdown
            label="Construction Stage"
            placeholder="Select current stage"
            value={values.construction_stage_id}
            selectedLabel={values.construction_stage_name}
            options={masterData?.constructionStages?.items || []}
            loading={masterLoading}
            error={masterData?.constructionStages?.error?.message || ''}
            validationError={errors.construction_stage_name}
            onRetry={onRetryMasterData}
            emptyMessage="No active construction stages found."
            leftIconName="git-branch-outline"
            disabled={submitting}
            onSelect={(option) =>
              onSelectMasterOption(
                'construction_stage_id',
                'construction_stage_name',
                option
              )
            }
          />

          <ProjectDropdown
            label="Project Status"
            placeholder="Select project status"
            value={values.project_status}
            selectedLabel={values.project_status}
            options={PROJECT_STATUS_OPTIONS}
            searchable={false}
            clearable={false}
            leftIconName="flag-outline"
            disabled={submitting}
            validationError={errors.project_status}
            onSelect={(option) =>
              onChangeField('project_status', option ? option.value : 'Planning')
            }
          />

          <CustomTextInput
            label="Overall Progress (%)"
            value={values.overall_progress_percentage}
            onChangeText={(text) =>
              onChangeField('overall_progress_percentage', text)
            }
            placeholder="0 to 100"
            leftIconName="speedometer-outline"
            keyboardType="number-pad"
            editable={!submitting}
            error={errors.overall_progress_percentage}
          />

          <View style={styles.progressPreviewWrap}>
            <ProgressIndicator
              value={previewProgress}
              label="Completion Preview"
            />
          </View>
        </ProjectFormSection>

        <ProjectFormSection
          title="Site Location"
          subtitle="Site address, district, and state"
          iconName="location-outline"
        >
          <CustomTextInput
            label="Site Location / Address"
            value={values.location}
            onChangeText={(text) => onChangeField('location', text)}
            placeholder="e.g. Whitefield Main Road"
            leftIconName="pin-outline"
            autoCapitalize="words"
            editable={!submitting}
            error={errors.location}
          />

          <View style={styles.twoColRow}>
            <CustomTextInput
              label="District"
              value={values.district}
              onChangeText={(text) => onChangeField('district', text)}
              placeholder="e.g. Bengaluru"
              autoCapitalize="words"
              editable={!submitting}
              error={errors.district}
              style={styles.halfCol}
            />

            <CustomTextInput
              label="State"
              value={values.state}
              onChangeText={(text) => onChangeField('state', text)}
              placeholder="e.g. Karnataka"
              autoCapitalize="words"
              editable={!submitting}
              error={errors.state}
              style={styles.halfCol}
            />
          </View>
        </ProjectFormSection>

        <ProjectFormSection
          title="Area & Budget"
          subtitle="Built-up/plot dimensions and estimated budget"
          iconName="calculator-outline"
        >
          <CustomTextInput
            label="Total Area"
            value={values.total_area}
            onChangeText={(text) => onChangeField('total_area', text)}
            placeholder="e.g. 4500"
            leftIconName="resize-outline"
            keyboardType="decimal-pad"
            editable={!submitting}
            error={errors.total_area}
          />

          <View>
            <Text style={styles.chipFieldLabel}>Area Unit</Text>
            <View style={styles.unitChipsRow}>
              {availableUnits.map((unitOption) => {
                const active = values.unit === unitOption;
                return (
                  <TouchableOpacity
                    key={unitOption}
                    disabled={submitting}
                    onPress={() => onChangeField('unit', unitOption)}
                    style={[
                      styles.unitChip,
                      active && styles.unitChipActive,
                    ]}
                    activeOpacity={0.8}
                  >
                    <Text
                      style={[
                        styles.unitChipText,
                        active && styles.unitChipTextActive,
                      ]}
                    >
                      {unitOption}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
            {errors.unit ? (
              <Text style={styles.inlineError}>{errors.unit}</Text>
            ) : null}
          </View>

          <CustomTextInput
            label="Estimated Budget (INR)"
            value={values.estimated_budget}
            onChangeText={(text) => onChangeField('estimated_budget', text)}
            placeholder="e.g. 12500000"
            leftIconName="cash-outline"
            keyboardType="decimal-pad"
            editable={!submitting}
            error={errors.estimated_budget}
          />
        </ProjectFormSection>

        <ProjectFormSection
          title="Project Timeline"
          subtitle="Planned start and expected completion dates"
          iconName="calendar-outline"
        >
          <ProjectDatePicker
            label="Start Date"
            value={values.start_date}
            onChange={(dateStr) => onChangeField('start_date', dateStr)}
            placeholder="Select start date"
            error={errors.start_date}
            disabled={submitting}
          />

          <ProjectDatePicker
            label="Expected Completion Date"
            value={values.expected_completion_date}
            onChange={(dateStr) =>
              onChangeField('expected_completion_date', dateStr)
            }
            placeholder="Select expected completion date"
            error={errors.expected_completion_date}
            disabled={submitting}
            helperText="Must be on or after the start date."
          />
        </ProjectFormSection>

        <View style={styles.actionsColumn}>
          <PrimaryButton
            title={isEdit ? 'Save Project Changes' : 'Create Project'}
            iconName={isEdit ? 'checkmark-done-outline' : 'add-circle-outline'}
            loading={submitting}
            disabled={submitting}
            onPress={onSubmit}
          />

          <SecondaryButton
            title="Cancel"
            disabled={submitting}
            onPress={onCancel}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xxxl,
  },
  warningBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    backgroundColor: colors.warningLight,
    borderWidth: 1,
    borderColor: colors.warning,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  warningTitle: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    color: colors.warningDark,
    marginBottom: 2,
  },
  warningBody: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  masterErrorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.secondarySoft,
    borderWidth: 1,
    borderColor: colors.secondary,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  masterErrorTitle: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
  },
  masterErrorBody: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    marginTop: 2,
  },
  retryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  retryPillText: {
    fontSize: typography.sizes.xs,
    color: colors.primaryDark,
    fontWeight: typography.weights.bold,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    backgroundColor: colors.errorLight,
    borderWidth: 1,
    borderColor: colors.error,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  bannerTextCol: {
    flex: 1,
  },
  errorTitle: {
    fontSize: typography.sizes.md,
    color: colors.error,
    fontWeight: typography.weights.bold,
  },
  errorDetailsList: {
    marginTop: 4,
    gap: 2,
  },
  errorDetailItem: {
    fontSize: typography.sizes.sm,
    color: colors.error,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.background,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  switchTextCol: {
    flex: 1,
    marginRight: spacing.md,
  },
  switchLabel: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
  },
  switchSub: {
    fontSize: typography.sizes.sm,
    color: colors.textMuted,
    marginTop: 2,
  },
  progressPreviewWrap: {
    backgroundColor: colors.background,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
  twoColRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  halfCol: {
    flex: 1,
  },
  chipFieldLabel: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    color: colors.textSecondary,
    marginBottom: 8,
  },
  unitChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  unitChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.background,
    borderWidth: 1.2,
    borderColor: colors.borderStrong,
  },
  unitChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  unitChipText: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    fontWeight: typography.weights.semibold,
  },
  unitChipTextActive: {
    color: colors.white,
    fontWeight: typography.weights.bold,
  },
  inlineError: {
    fontSize: typography.sizes.sm,
    color: colors.error,
    marginTop: 5,
    fontWeight: typography.weights.semibold,
  },
  actionsColumn: {
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
});
