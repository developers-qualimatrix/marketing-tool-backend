import { SocialAdapter } from './SocialAdapter';
import { FacebookAdapter } from './FacebookAdapter';
import { LinkedInAdapter } from './LinkedInAdapter';
import { TwitterAdapter } from './TwitterAdapter';

/**
 * Registry Pattern for Social Adapters.
 * Centralizes platform-specific logic and simplifies the service layer.
 */
export class SocialAdapterRegistry {
    private static adapters: Map<string, SocialAdapter> = new Map();

    static {
        // Registering real adapters
        this.adapters.set('FACEBOOK', new FacebookAdapter());
        this.adapters.set('LINKEDIN', new LinkedInAdapter());
        this.adapters.set('TWITTER', new TwitterAdapter());
    }

    /**
     * Retrieves the correct adapter for a given platform.
     * @param platform - The platform enum (e.g., FACEBOOK, LINKEDIN).
     */
    static getAdapter(platform: string): SocialAdapter | null {
        return this.adapters.get(platform) || null;
    }
}
