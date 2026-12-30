<script setup lang="ts">
import { Form } from '@inertiajs/vue3';
import { Eye, EyeOff, LockKeyhole, RefreshCw } from '@lucide/vue';
import { ref } from 'vue';
import AlertError from '@/components/AlertError.vue';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { useTwoFactorAuth } from '@/composables/useTwoFactorAuth';
import { regenerateRecoveryCodes } from '@/routes/two-factor';

const { recoveryCodesList, fetchRecoveryCodes, errors } = useTwoFactorAuth();
const isRecoveryCodesVisible = ref(false);
const loading = ref(false);

const loadCodes = async () => {
    loading.value = true;
    try {
        await fetchRecoveryCodes();
    } finally {
        loading.value = false;
    }
};

const toggleRecoveryCodesVisibility = async () => {
    isRecoveryCodesVisible.value = !isRecoveryCodesVisible.value;

    if (isRecoveryCodesVisible.value) {
        await loadCodes();
    } else {
        recoveryCodesList.value = [];
    }
};
</script>

<template>
    <section class="rounded-xl border bg-card p-4 sm:p-6">
        <div class="flex items-start gap-3">
            <div
                class="flex size-11 shrink-0 items-center justify-center rounded-lg border bg-muted text-muted-foreground"
            >
                <LockKeyhole class="size-5" aria-hidden="true" />
            </div>
            <div class="min-w-0">
                <h2 class="font-semibold">Recovery codes</h2>
                <p class="mt-1 text-sm leading-relaxed text-muted-foreground">
                    If you lose access to your authenticator, use a recovery
                    code to sign in. Save them in a secure password manager.
                </p>
            </div>
        </div>

        <div class="mt-5 border-t pt-4">
            <Button
                variant="outline"
                class="w-full sm:w-auto"
                :aria-expanded="isRecoveryCodesVisible"
                aria-controls="recovery-codes-panel"
                :disabled="loading"
                @click="toggleRecoveryCodesVisibility"
            >
                <component
                    :is="isRecoveryCodesVisible ? EyeOff : Eye"
                    aria-hidden="true"
                />
                {{ isRecoveryCodesVisible ? 'Hide' : 'View' }} recovery codes
            </Button>

            <div id="recovery-codes-panel" v-show="isRecoveryCodesVisible">
                <div
                    v-if="isRecoveryCodesVisible"
                    class="mt-4 space-y-4"
                    :aria-busy="loading"
                >
                    <div
                        v-if="loading"
                        class="flex items-center gap-2 rounded-lg border bg-muted/50 p-4 text-sm text-muted-foreground"
                        role="status"
                    >
                        <Spinner />
                        Loading recovery codes…
                    </div>
                    <div v-else-if="errors.length" class="space-y-3">
                        <AlertError :errors="errors" />
                        <Button
                            variant="outline"
                            type="button"
                            @click="loadCodes"
                        >
                            Try again
                        </Button>
                    </div>
                    <template v-else>
                        <ul
                            v-if="recoveryCodesList.length"
                            class="grid grid-cols-1 gap-2 rounded-lg border bg-muted/40 p-3 font-mono text-sm sm:grid-cols-2 sm:p-4"
                        >
                            <li
                                v-for="code in recoveryCodesList"
                                :key="code"
                                class="rounded bg-background px-2 py-1.5 break-all"
                            >
                                {{ code }}
                            </li>
                        </ul>
                        <p
                            v-else
                            class="rounded-lg border bg-muted/40 p-4 text-sm text-muted-foreground"
                        >
                            No recovery codes remain. Regenerate codes to regain
                            a backup sign-in method.
                        </p>
                        <p
                            class="text-xs leading-relaxed text-muted-foreground"
                        >
                            Each recovery code can be used once. Regenerating
                            codes replaces all of your existing codes, including
                            those you have already saved.
                        </p>
                        <Form
                            v-bind="regenerateRecoveryCodes.form()"
                            method="post"
                            :options="{ preserveScroll: true }"
                            @success="loadCodes"
                            #default="{ processing }"
                        >
                            <Button
                                variant="outline"
                                type="submit"
                                class="w-full sm:w-auto"
                                :disabled="processing || loading"
                            >
                                <Spinner v-if="processing" />
                                <RefreshCw v-else aria-hidden="true" />
                                Regenerate codes
                            </Button>
                        </Form>
                    </template>
                </div>
            </div>
        </div>
    </section>
</template>
