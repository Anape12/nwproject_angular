import { Component, signal } from "@angular/core";
import { projectRequest } from "../infr/project-request";

import { CustomButtonComponent } from "../component/button/Custom-Button-Component";
import { CustomTextComponent } from "../component/text/Custom-Text-Component";
import { CustomTextType } from "../component/text/Custom-Text-Type";
interface SearchRow {
    id: number;
    userId: string;
    permission: string | null;
}

@Component({
    imports: [CustomTextComponent, CustomButtonComponent],
    selector: "nw-user-search",
    templateUrl: "./user-search.html",
    host: { style: "display: contents" },
})
export class UserSearchComponent {
    readonly CustomTextType = CustomTextType;
    readonly searchUrl = projectRequest.url("userSearch");
    readonly searchFailed = signal(false);
    readonly searching = signal(false);
    readonly results = signal<SearchRow[] | null>(null);
    readonly userId = signal("");

    async search(event: Event, userId: string): Promise<void> {
        event.preventDefault();
        if (this.searching()) return;
        this.searching.set(true);
        this.searchFailed.set(false);
        this.results.set(null);
        try {
            const response = await projectRequest.request("userSearch", {
                method: "POST",
                body: new URLSearchParams({ userId }),
            });
            if (response.redirected) {
                location.assign(response.url);
                return;
            }
            if (!response.ok) throw new Error("User search failed");
            this.results.set(await response.json());
        } catch {
            this.searchFailed.set(true);
        } finally {
            this.searching.set(false);
        }
    }

    /** テキスト部品から受け取った値を保持し、2文字以上なら自動検索する。 */
    public onInputSearch(userId: string): void {
        this.userId.set(userId);
        if (userId.length >= 2) {
            this.search(new Event("input"), userId);
        }
    }

    closeWindow(): void {
        window.close();
    }
}
