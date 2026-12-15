<template>
  <CityLineCascadingMenu
    variant="button"
    :cities="cities"
    :selected-city-code="cityCode"
    :selected-line-code="lineCode"
    label="选择城市与线路"
    :navigate="false"
    @select="(c, l) => emit('select', c, l)"
  />
</template>

<script setup lang="ts">
import type { CityWithLines } from '@subway/shared';
import CityLineCascadingMenu from '../layout/CityLineCascadingMenu.vue';

defineProps<{
  cities: CityWithLines[];
  cityCode: string;
  lineCode: string;
}>();

const emit = defineEmits<{
  (e: 'select', cityCode: string, lineCode: string): void;
}>();
</script>
