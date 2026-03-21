import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getPricingRules,
  createPricingRule,
  deletePricingRule,
  type CreatePricingRuleInput,
} from '../api/clubs';

export function usePricingRules(clubId: number) {
  return useQuery({
    queryKey: ['pricingRules', clubId],
    queryFn: () => getPricingRules(clubId),
    enabled: !!clubId,
  });
}

export function useAddPricingRule(clubId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreatePricingRuleInput) => createPricingRule(clubId, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pricingRules', clubId] }),
  });
}

export function useDeletePricingRule(clubId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (ruleId: number) => deletePricingRule(clubId, ruleId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pricingRules', clubId] }),
  });
}
