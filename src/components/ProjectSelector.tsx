/**
 * Project Selector - Select project and tags for session
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Modal,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { COLORS, SPACING, RADIUS, FONT_SIZES, SHADOWS } from '../constants/theme';
import { ProjectManager, type Project, type Tag } from '../services/projectManager';

interface ProjectSelectorProps {
  visible: boolean;
  onClose: () => void;
  onSelect: (project?: Project, tags?: Tag[]) => void;
  selectedProject?: Project;
  selectedTags?: Tag[];
}

export function ProjectSelector({
  visible,
  onClose,
  onSelect,
  selectedProject,
  selectedTags = [],
}: ProjectSelectorProps) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [currentProject, setCurrentProject] = useState<Project | undefined>(selectedProject);
  const [currentTags, setCurrentTags] = useState<Tag[]>(selectedTags);
  const [showCreateProject, setShowCreateProject] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const loadedProjects = await ProjectManager.getAllProjects();
    const loadedTags = await ProjectManager.getAllTags();
    setProjects(loadedProjects);
    setTags(loadedTags);
  };

  const toggleTag = (tag: Tag) => {
    if (currentTags.find((t) => t.id === tag.id)) {
      setCurrentTags(currentTags.filter((t) => t.id !== tag.id));
    } else {
      setCurrentTags([...currentTags, tag]);
    }
  };

  const handleDone = () => {
    onSelect(currentProject, currentTags);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <BlurView intensity={20} tint="dark" style={styles.modalContainer}>
        <View style={styles.modalContent}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Categorize Session</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={28} color={COLORS.text} />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            {/* Project Selection */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Project</Text>
                <TouchableOpacity
                  onPress={() => setShowCreateProject(true)}
                  style={styles.addButton}
                >
                  <Ionicons name="add" size={20} color={COLORS.tint} />
                  <Text style={styles.addButtonText}>New</Text>
                </TouchableOpacity>
              </View>

              {/* No Project Option */}
              <TouchableOpacity
                style={[
                  styles.projectCard,
                  !currentProject && styles.projectCardSelected,
                ]}
                onPress={() => setCurrentProject(undefined)}
              >
                <View style={[styles.projectIcon, { backgroundColor: '#666666' }]}>
                  <Text style={styles.projectEmoji}>📋</Text>
                </View>
                <Text style={styles.projectName}>No Project</Text>
                {!currentProject && (
                  <Ionicons name="checkmark-circle" size={24} color={COLORS.tint} />
                )}
              </TouchableOpacity>

              {/* Projects List */}
              {projects.map((project) => (
                <TouchableOpacity
                  key={project.id}
                  style={[
                    styles.projectCard,
                    currentProject?.id === project.id && styles.projectCardSelected,
                  ]}
                  onPress={() => setCurrentProject(project)}
                >
                  <View style={[styles.projectIcon, { backgroundColor: project.color }]}>
                    <Text style={styles.projectEmoji}>{project.icon}</Text>
                  </View>
                  <View style={styles.projectInfo}>
                    <Text style={styles.projectName}>{project.name}</Text>
                    {project.description && (
                      <Text style={styles.projectDescription} numberOfLines={1}>
                        {project.description}
                      </Text>
                    )}
                  </View>
                  {currentProject?.id === project.id && (
                    <Ionicons name="checkmark-circle" size={24} color={COLORS.tint} />
                  )}
                </TouchableOpacity>
              ))}
            </View>

            {/* Tags Selection */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Tags (optional)</Text>
              <View style={styles.tagsContainer}>
                {tags.map((tag) => {
                  const isSelected = !!currentTags.find((t) => t.id === tag.id);
                  return (
                    <TouchableOpacity
                      key={tag.id}
                      style={[
                        styles.tagChip,
                        isSelected && [
                          styles.tagChipSelected,
                          { backgroundColor: tag.color },
                        ],
                      ]}
                      onPress={() => toggleTag(tag)}
                    >
                      <Text style={styles.tagEmoji}>{tag.icon}</Text>
                      <Text
                        style={[
                          styles.tagName,
                          isSelected && styles.tagNameSelected,
                        ]}
                      >
                        {tag.name}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          </ScrollView>

          {/* Done Button */}
          <TouchableOpacity style={styles.doneButton} onPress={handleDone}>
            <Text style={styles.doneButtonText}>Done</Text>
          </TouchableOpacity>
        </View>
      </BlurView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.bg,
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    maxHeight: '85%',
    paddingBottom: 34,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerTitle: {
    fontSize: FONT_SIZES.xl,
    fontWeight: '700',
    color: COLORS.text,
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.cardBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  section: {
    padding: SPACING.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '700',
    color: COLORS.text,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.tint + '20',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  addButtonText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.tint,
    marginLeft: 4,
  },
  projectCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.cardBg,
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    marginBottom: SPACING.sm,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  projectCardSelected: {
    borderColor: COLORS.tint,
    backgroundColor: COLORS.tint + '10',
  },
  projectIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  projectEmoji: {
    fontSize: 24,
  },
  projectInfo: {
    flex: 1,
  },
  projectName: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 2,
  },
  projectDescription: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: SPACING.sm,
  },
  tagChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.cardBg,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    marginRight: SPACING.sm,
    marginBottom: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  tagChipSelected: {
    borderColor: 'transparent',
  },
  tagEmoji: {
    fontSize: 16,
    marginRight: 6,
  },
  tagName: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.text,
  },
  tagNameSelected: {
    color: '#FFFFFF',
  },
  doneButton: {
    backgroundColor: COLORS.tint,
    marginHorizontal: SPACING.lg,
    paddingVertical: 16,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    ...SHADOWS.medium,
  },
  doneButtonText: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
