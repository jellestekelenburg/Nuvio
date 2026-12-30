<script setup lang="ts">
import { Form, Head } from '@inertiajs/vue3';
import { Shield, ShieldBan, ShieldCheck } from '@lucide/vue';
import { onUnmounted, ref } from 'vue';
import Heading from '@/components/Heading.vue';
import TwoFactorRecoveryCodes from '@/components/TwoFactorRecoveryCodes.vue';
import TwoFactorSetupModal from '@/components/TwoFactorSetupModal.vue';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { useTwoFactorAuth } from '@/composables/useTwoFactorAuth';
import AppLayout from '@/layouts/AppLayout.vue';
import SettingsLayout from '@/layouts/settings/Layout.vue';
import { disable, enable, show } from '@/routes/two-factor';
import type { BreadcrumbItem } from '@/types';

type Props = {
    requiresConfirmation?: boolean;
    twoFactorEnabled?: boolean;
};

withDefaults(defineProps<Props>(), {
    requiresConfirmation: false,
    twoFactorEnabled: false,
});

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Two-Factor Authentication',
        href: show.url(),
    },
];

const { hasSetupData, clearTwoFactorAuthData } = useTwoFactorAuth();
const showSetupModal = ref<boolean>(false);

onUnmounted(() => {
    clearTwoFactorAuthData();
});
</script>

<template>
    <AppLayout :breadcrumbs="breadcrumbs">
        <Head title="Two-Factor Authentication" />

        <h1 class="sr-only">Two-Factor Authentication Settings</h1>

        <SettingsLayout>
            <div class="space-y-6">
                <Heading
                    variant="small"
                    title="Two-Factor Authentication"
                    description="Add an extra layer of protection to your account."
                />

                <section class="rounded-xl border bg-card p-4 sm:p-6">
                    <div class="flex items-start gap-3">
                        <div
                            class="flex size-11 shrink-0 items-center justify-center rounded-lg border"
                            :class="
                                twoFactorEnabled
                                    ? 'border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                                    : 'bg-muted text-muted-foreground'
                            "
                        >
                            <component
                                :is="twoFactorEnabled ? ShieldCheck : Shield"
                                class="size-5"
                                aria-hidden="true"
                            />
                        </div>
                        <div class="min-w-0 space-y-2">
                            <div class="flex flex-wrap items-center gap-2">
                                <h2 class="font-semibold">Authenticator app</h2>
                                <Badge
                                    :variant="
                                        twoFactorEnabled
                                            ? 'outline'
                                            : 'secondary'
                                    "
                                    :class="
                                        twoFactorEnabled
                                            ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                                            : ''
                                    "
                                >
                                    {{
                                        twoFactorEnabled
                                            ? 'Enabled'
                                            : 'Not enabled'
                                    }}
                                </Badge>
                            </div>
                            <p
                                class="text-sm leading-relaxed text-muted-foreground"
                            >
                                {{
                                    twoFactorEnabled
                                        ? 'Your account is protected with a second step at sign-in. Use the six-digit code from your authenticator app after entering your password.'
                                        : 'Add a second layer of security to your account. After entering your password, you will be asked for a six-digit code from your authenticator app.'
                                }}
                            </p>
                        </div>
                    </div>

                    <div v-if="!twoFactorEnabled" class="mt-5 border-t pt-4">
                        <Button
                            v-if="hasSetupData"
                            class="w-full sm:w-auto"
                            @click="showSetupModal = true"
                        >
                            <ShieldCheck aria-hidden="true" />
                            Continue setup
                        </Button>
                        <Form
                            v-else
                            v-bind="enable.form()"
                            @success="showSetupModal = true"
                            #default="{ processing }"
                        >
                            <Button
                                type="submit"
                                class="h-auto min-h-9 w-full whitespace-normal sm:w-auto"
                                :disabled="processing"
                            >
                                <Spinner v-if="processing" />
                                <ShieldCheck v-else aria-hidden="true" />
                                Enable two-factor authentication
                            </Button>
                        </Form>
                    </div>
                </section>

                <template v-if="twoFactorEnabled">
                    <TwoFactorRecoveryCodes />

                    <section class="rounded-xl border bg-card p-4 sm:p-6">
                        <h2 class="font-semibold">
                            Disable two-factor authentication
                        </h2>
                        <p
                            class="mt-1 text-sm leading-relaxed text-muted-foreground"
                        >
                            Turning off this extra layer of protection means you
                            will only need your password to sign in.
                        </p>
                        <Form
                            v-bind="disable.form()"
                            @success="clearTwoFactorAuthData"
                            class="mt-4"
                            #default="{ processing }"
                        >
                            <Button
                                variant="destructive"
                                type="submit"
                                class="h-auto min-h-9 w-full whitespace-normal sm:w-auto"
                                :disabled="processing"
                            >
                                <Spinner v-if="processing" />
                                <ShieldBan v-else aria-hidden="true" />
                                Disable 2FA
                            </Button>
                        </Form>
                    </section>
                </template>

                <TwoFactorSetupModal
                    v-model:isOpen="showSetupModal"
                    :requiresConfirmation="requiresConfirmation"
                    :twoFactorEnabled="twoFactorEnabled"
                />
            </div>
        </SettingsLayout>
    </AppLayout>
</template>
