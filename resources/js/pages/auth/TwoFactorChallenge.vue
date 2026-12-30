<script setup lang="ts">
import { Form, Head } from '@inertiajs/vue3';
import { KeyRound, ShieldCheck } from '@lucide/vue';
import { computed, nextTick, ref, useTemplateRef } from 'vue';
import InputError from '@/components/InputError.vue';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    InputOTP,
    InputOTPGroup,
    InputOTPSlot,
} from '@/components/ui/input-otp';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import AuthLayout from '@/layouts/AuthLayout.vue';
import { store } from '@/routes/two-factor/login';
import type { TwoFactorConfigContent } from '@/types';

const showRecoveryInput = ref(false);
const code = ref('');
const inputContainer = useTemplateRef('inputContainer');

const authConfigContent = computed<TwoFactorConfigContent>(() => {
    if (showRecoveryInput.value) {
        return {
            title: 'Use a recovery code',
            description:
                'Enter one of your saved recovery codes to securely access your account.',
            buttonText: 'Use an authenticator code instead',
        };
    }

    return {
        title: 'Verify your identity',
        description:
            'Enter the six-digit code from your authenticator app to finish signing in.',
        buttonText: 'Use a recovery code instead',
    };
});

const toggleRecoveryMode = async (clearErrors: () => void): Promise<void> => {
    showRecoveryInput.value = !showRecoveryInput.value;
    clearErrors();
    code.value = '';
    await nextTick();
    inputContainer.value
        ?.querySelector<HTMLInputElement>('input:not([type=hidden])')
        ?.focus();
};
</script>

<template>
    <AuthLayout
        :title="authConfigContent.title"
        :description="authConfigContent.description"
    >
        <Head title="Two-Factor Authentication" />

        <div ref="inputContainer" class="space-y-6">
            <template v-if="!showRecoveryInput">
                <Form
                    v-bind="store.form()"
                    class="space-y-5"
                    reset-on-error
                    @error="code = ''"
                    #default="{ errors, processing, clearErrors }"
                >
                    <input type="hidden" name="code" :value="code" />
                    <div class="space-y-3 text-center">
                        <Label for="otp" class="justify-center"
                            >Authentication code</Label
                        >
                        <div class="flex justify-center">
                            <InputOTP
                                id="otp"
                                v-model="code"
                                :maxlength="6"
                                :disabled="processing"
                                autocomplete="one-time-code"
                                inputmode="numeric"
                                pattern="^[0-9]*$"
                                :aria-invalid="!!errors.code"
                                aria-describedby="otp-error"
                                autofocus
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
                            id="otp-error"
                            role="alert"
                            :message="errors.code"
                        />
                    </div>
                    <Button
                        type="submit"
                        class="w-full"
                        :disabled="processing || code.length !== 6"
                    >
                        <Spinner v-if="processing" />
                        <ShieldCheck v-else aria-hidden="true" />
                        Verify and sign in
                    </Button>
                    <Button
                        type="button"
                        variant="link"
                        class="h-auto w-full px-0 whitespace-normal text-muted-foreground"
                        :disabled="processing"
                        @click="toggleRecoveryMode(clearErrors)"
                    >
                        {{ authConfigContent.buttonText }}
                    </Button>
                </Form>
            </template>

            <template v-else>
                <Form
                    v-bind="store.form()"
                    class="space-y-5"
                    reset-on-error
                    #default="{ errors, processing, clearErrors }"
                >
                    <div class="grid gap-2">
                        <Label for="recovery-code">Recovery code</Label>
                        <Input
                            id="recovery-code"
                            name="recovery_code"
                            type="text"
                            placeholder="Enter recovery code"
                            autocomplete="off"
                            autocapitalize="off"
                            spellcheck="false"
                            :disabled="processing"
                            :aria-invalid="!!errors.recovery_code"
                            aria-describedby="recovery-error recovery-hint"
                            required
                        />
                        <InputError
                            id="recovery-error"
                            role="alert"
                            :message="errors.recovery_code"
                        />
                        <p
                            id="recovery-hint"
                            class="text-xs text-muted-foreground"
                        >
                            Each recovery code can only be used once.
                        </p>
                    </div>
                    <Button type="submit" class="w-full" :disabled="processing">
                        <Spinner v-if="processing" />
                        <KeyRound v-else aria-hidden="true" />
                        Verify and sign in
                    </Button>
                    <Button
                        type="button"
                        variant="link"
                        class="h-auto w-full px-0 whitespace-normal text-muted-foreground"
                        :disabled="processing"
                        @click="toggleRecoveryMode(clearErrors)"
                    >
                        {{ authConfigContent.buttonText }}
                    </Button>
                </Form>
            </template>
        </div>
    </AuthLayout>
</template>
