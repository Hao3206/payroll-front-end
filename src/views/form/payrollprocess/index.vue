<template>
  <div class="container">
    <Breadcrumb :items="['menu.form', 'menu.form.payrollprocess']" />
    <a-spin :loading="loading" style="width: 100%">
      <a-card class="general-card">
        <template #title>
          <!-- {{ $t('stepForm.step.title') }} -->
          Payroll Check
        </template>
        <template>
          <a-space direction="vertical" :style="{ width: '100%' }">
            <a-upload action="/" />
            <a-upload action="/" disabled style="margin-top: 40px" />
          </a-space>
        </template>

        <div class="wrapper">
          <a-steps
            v-model:current="step"
            style="width: 580px"
            line-less
            class="steps"
          >
            <a-step :description="$t('stepForm.step.title.baseInfo')">
              {{ $t('stepForm.step.title.baseInfo') }}
            </a-step>
            <a-step :description="$t('stepForm.step.subTitle.finish')">
              {{ $t('stepForm.step.title.finish') }}
            </a-step>
          </a-steps>
          <keep-alive>
            <BaseInfo v-if="step === 1" @change-step="changeStep" />
            <Success
              v-else-if="step === 2"
              @change-step="changeStep"
              :data="submitModel"
            />
          </keep-alive>
        </div>
      </a-card>
    </a-spin>
  </div>
</template>

<script lang="ts" setup>
  import { ref } from 'vue';
  import useLoading from '@/hooks/loading';
  import {
    BaseInfoModel,
    ChannelInfoModel,
    UnitChannelModel,
  } from '@/api/form';
  import BaseInfo from './components/base-info.vue';
  import Success from './components/success.vue';

  const { loading, setLoading } = useLoading(false);
  const step = ref(1);
  // const stepData = ref(120);

  const submitModel = ref({}); // 确保此处已正确设置数据

  const submitForm = async () => {
    setLoading(true);
    try {
      // await submitChannelForm(submitModel.value); // The mock api default success
      step.value = 2;
      submitModel.value = {}; // init
    } catch (err) {
      // you can report use errorHandler or other
    } finally {
      setLoading(false);
    }
  };

  const changeStep = (direction: string | number, model, model1) => {
    if (typeof direction === 'number') {
      step.value = direction;
      return;
    }

    if (direction === 'forward' || direction === 'submit') {
      if (direction === 'submit') {
        submitForm();
        return;
      }
      step.value += 1;
    } else if (direction === 'backward') {
      step.value -= 1;
    }
    console.log(step.value);
    console.log('Data to pass:', model);
    submitModel.value = model;
    // stepData.value = submitModel.value;
  };
  console.log('Data to pass:', submitModel.value);
</script>

<script lang="ts">
  export default {
    name: 'Step',
  };
</script>

<style scoped lang="less">
  .container {
    padding: 0 20px 20px 20px;
  }
  .wrapper {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 64px 0;
    background-color: var(--color-bg-2);
    :deep(.arco-form) {
      .arco-form-item {
        &:last-child {
          margin-top: 20px;
        }
      }
    }
  }

  .steps {
    margin-bottom: 76px;
  }
</style>
