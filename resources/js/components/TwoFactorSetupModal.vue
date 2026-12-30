<script setup lang="ts">
import { Form } from '@inertiajs/vue3';
import { Check, Copy, ScanLine, ShieldCheck } from '@lucide/vue';
import { useClipboard } from '@vueuse/core';
import { computed, nextTick, ref, useTemplateRef, watch } from 'vue';
import AlertError from '@/components/AlertError.vue';
import InputError from '@/components/InputError.vue';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import {
    InputOTP,
    InputOTPGroup,
    InputOTPSlot,
} from '@/components/ui/input-otp';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { useTwoFactorAuth } from '@/composables/useTwoFactorAuth';
import { confirm } from '@/routes/two-factor';
import type { TwoFactorConfigContent } from '@/types';

type Props = {
    requiresConfirmation: boolean;
    twoFactorEnabled: boolean;
};

const props = defineProps<Props>();
const isOpen = defineModel<boolean>('isOpen');

const { copy, copied } = useClipboard();
const {
    qrCodeSvg,
    manualSetupKey,
    hasSetupData,
    clearSetupData,
    fetchSetupData,
    errors,
} = useTwoFactorAuth();

const showVerificationStep = ref(false);
const setupLoading = ref(false);
const code = ref('');
const pinInputContainerRef = useTemplateRef('pinInputContainerRef');

const modalConfig = computed<TwoFactorConfigContent>(() => {
    if (props.twoFactorEnabled) {
        return {
            title: 'Two-factor authentication enabled',
            description:
                'Add this account to your authenticator app before closing this window.',
            buttonText: 'Done',
        };
    }

    if (showVerificationStep.value) {
        return {
            title: 'Verify your authenticator',
            description:
                'Enter the six-digit code from your authenticator app to finish setup.',
            buttonText: 'Verify and enable',
        };
    }

    return {
        title: 'Set up your authenticator',
        description:
            'Open your authenticator app and add a new account by scanning this QR code or entering the setup key.',
        buttonText: 'Continue',
    };
});

const loadSetupData = async () => {
    if (setupLoading.value) return;

    setupLoading.value = true;
    try {
        await fetchSetupData();
    } finally {
        setupLoading.value = false;
    }
};

const handleModalNextStep = async () => {
    if (props.requiresConfirmation && !props.twoFactorEnabled) {
        showVerificationStep.value = true;
        await nextTick();
        pinInputContainerRef.value
            ?.querySelector<HTMLInputElement>('input:not([type=hidden])')
            ?.focus();
        return;
    }

    clearSetupData();
    isOpen.value = false;
};

const resetModalState = () => {
    if (props.twoFactorEnabled) {
        clearSetupData();
    }

    showVerificationStep.value = false;
    code.value = '';
};

watch(
    () => isOpen.value,
    async (open) => {
        if (!open) {
            resetModalState();
            return;
        }

        if (!hasSetupData.value) {
            await loadSetupData();
        }
    },
);
</script>

<template>
    <Dialog :open="isOpen" @update:open="isOpen = $event">
        <DialogContent
            class="max-h-[calc(100dvh-2rem)] overflow-y-auto p-4 sm:max-w-md sm:p-6"
        >
            <DialogHeader class="gap-3 pr-7 text-left">
                <div
                    class="flex size-11 items-center justify-center rounded-lg border bg-muted text-foreground"
                >
                    <component
                        :is="
                            showVerificationStep || twoFactorEnabled
                                ? ShieldCheck
                                : ScanLine
                        "
                        class="size-5"
                        aria-hidden="true"
                    />
                </div>
                <div
                    v-if="requiresConfirmation && !twoFactorEnabled"
                    class="flex items-center gap-2 text-xs font-medium text-muted-foreground"
                >
                    <span>Step {{ showVerificationStep ? 2 : 1 }} of 2</span>
                    <span aria-hidden="true" class="h-px flex-1 bg-border" />
                </div>
                <DialogTitle>{{ modalConfig.title }}</DialogTitle>
                <DialogDescription>{{
                    modalConfig.description
                }}</DialogDescription>
            </DialogHeader>

            <div
                v-if="!showVerificationStep"
                class="space-y-5"
                :aria-busy="setupLoading"
            >
                <div
                    v-if="setupLoading || (!hasSetupData && !errors.length)"
                    class="grid min-h-48 place-content-center gap-2 rounded-lg border bg-muted/40 text-center text-sm text-muted-foreground"
                    role="status"
                >
                    <Spinner class="mx-auto size-5" />
                    Loading authenticator setup…
                </div>
                <div v-else-if="errors.length" class="space-y-3">
                    <AlertError :errors="errors" />
                    <Button
                        class="w-full"
                        variant="outline"
                        type="button"
                        @click="loadSetupData"
                    >
                        Try again
                    </Button>
                </div>
                <template v-else>
                    <!-- Keep the QR code on white in both themes for reliable scanning. -->
                    <div
                        class="grid place-items-center rounded-lg border bg-muted/40 p-3"
                    >
                        <div class="w-full max-w-52 rounded-md bg-white p-3">
                            <div
                                v-html="qrCodeSvg"
                                role="img"
                                aria-label="Authenticator setup QR code"
                                class="mx-auto aspect-square [&_svg]:size-full"
                            />
                        </div>
                    </div>

                    <div class="space-y-2">
                        <Label for="setup-key">Can't scan the QR code?</Label>
                        <p class="text-xs text-muted-foreground">
                            Enter this key manually in your authenticator app.
                            Keep it private.
                        </p>
                        <div class="flex items-center gap-2">
                            <Input
                                id="setup-key"
                                type="text"
                                readonly
                                :model-value="manualSetupKey ?? ''"
                                class="min-w-0 flex-1 font-mono text-xs"
                            />
                            <Button
                                type="button"
                                variant="outline"
                                size="icon"
                                :aria-label="
                                    copied
                                        ? 'Setup key copied'
                                        : 'Copy setup key'
                                "
                                @click="copy(manualSetupKey || '')"
                            >
                                <Check
                                    v-if="copied"
                                    aria-hidden="true"
                                    class="text-emerald-600 dark:text-emerald-400"
                                />
                                <Copy v-else aria-hidden="true" />
                            </Button>
                            <span class="sr-only" role="status">{{
                                copied ? 'Setup key copied' : ''
                            }}</span>
                        </div>
                    </div>

                    <Button
                        class="w-full"
                        type="button"
                        @click="handleModalNextStep"
                    >
                        {{ modalConfig.buttonText }}
                    </Button>
                </template>
            </div>

            <Form
                v-else
                v-bind="confirm.form()"
                error-bag="confirmTwoFactorAuthentication"
                reset-on-error
                @finish="code = ''"
                @success="isOpen = false"
                v-slot="{ errors, processing }"
            >
                <div ref="pinInputContainerRef" class="space-y-5">
                    <input type="hidden" name="code" :value="code" />
                    <div class="space-y-3 text-center">
                        <Label for="setup-otp" class="justify-center"
                            >Authentication code</Label
                        >
                        <div class="flex justify-center">
                            <InputOTP
                                id="setup-otp"
                                v-model="code"
                                :maxlength="6"
                                :disabled="processing"
                                autocomplete="one-time-code"
                                inputmode="numeric"
                                pattern="^[0-9]*$"
                                :aria-invalid="!!errors.code"
                                aria-describedby="setup-otp-error"
                            >
                                <InputOTPGroup>
                                    <InputOTPSlot
                                        v-for="index in 6"
                                        :key="index"
                                        :index="index - 1"
                                        class="h-11 w-7 text-lg font-medium tabular-nums min-[380px]:w-9 sm:w-10"
                                    />
                                </InputOTPGroup>
                            </InputOTP>
                        </div>
                        <InputError
                            id="setup-otp-error"
                            role="alert"
                            :message="errors.code"
                        />
                    </div>
                    <div class="flex flex-col-reverse gap-2 sm:flex-row">
                        <Button
                            type="button"
                            variant="outline"
                            class="flex-1"
                            @click="
                                showVerificationStep = false;
                                code = '';
                            "
                            :disabled="processing"
                        >
                            Back
                        </Button>
                        <Button
                            type="submit"
                            class="flex-1"
                            :disabled="processing || code.length !== 6"
                        >
                            <Spinner v-if="processing" />
                            {{ modalConfig.buttonText }}
                        </Button>
                    </div>
                </div>
            </Form>
        </DialogContent>
    </Dialog>
</template>
