import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../api/client';

// Fetch list of courses for the logged-in user (Student enrolled courses or Faculty created courses)
export const useCoursesList = (searchQuery = '') => {
  return useQuery({
    queryKey: ['courses', searchQuery],
    queryFn: async () => {
      const { data } = await api.get('/courses/');
      if (!searchQuery) return data;
      
      const query = searchQuery.toLowerCase();
      return data.filter(
        (course) =>
          course.title?.toLowerCase().includes(query) ||
          course.code?.toLowerCase().includes(query) ||
          course.description?.toLowerCase().includes(query)
      );
    },
  });
};

// Fetch single course detail with modules, materials, live classes & assignments
export const useCourseDetail = (courseId) => {
  return useQuery({
    queryKey: ['course', courseId],
    queryFn: async () => {
      const { data } = await api.get(`/courses/${courseId}/`);
      return data;
    },
    enabled: !!courseId, // Only fetch when courseId is available
  });
};

// Optimistic mutation to toggle material completion state
export const useToggleMaterial = (courseId) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (materialId) => {
      const { data } = await api.post(`/materials/${materialId}/toggle/`);
      return data;
    },
    onMutate: async (materialId) => {
      // Cancel outgoing refetches so they don't overwrite our optimistic update
      await queryClient.cancelQueries({ queryKey: ['course', courseId] });

      // Snapshot the previous value
      const previousCourse = queryClient.getQueryData(['course', courseId]);

      // Optimistically update to the new value in cache
      if (previousCourse) {
        queryClient.setQueryData(['course', courseId], {
          ...previousCourse,
          modules: previousCourse.modules.map((mod) => ({
            ...mod,
            materials: mod.materials.map((mat) =>
              mat.id === materialId ? { ...mat, is_completed: !mat.is_completed } : mat
            ),
          })),
        });
      }

      return { previousCourse };
    },
    // Rollback to previous value on error
    onError: (_err, _variables, context) => {
      if (context?.previousCourse) {
        queryClient.setQueryData(['course', courseId], context.previousCourse);
      }
    },
    // Always refetch after error or success to keep server and UI in sync
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['course', courseId] });
      queryClient.invalidateQueries({ queryKey: ['courses'] });
    },
  });
};

// Mutation for Faculty to create a new course
export const useCreateCourse = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (newCourseData) => {
      // Hits the DRF ViewSet route (/api/courses-manage/) for faculty/admin course creation
      const { data } = await api.post('/courses-manage/', newCourseData);
      return data;
    },
    onSuccess: () => {
      // Refetch the courses list automatically after a new course is created
      queryClient.invalidateQueries({ queryKey: ['courses'] });
    },
  });
};