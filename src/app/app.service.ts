import { Injectable } from "@angular/core";
import { AccountInfo, BrowserAuthError, Configuration, PublicClientApplication, SilentRequest } from "@azure/msal-browser";
import { BehaviorSubject } from "rxjs";

const msalConfig: Configuration = {
    auth: {
        clientId : 'd7637ee2-f9f2-4146-bfcc-4374f93ee2bb',
        authority: 'https://login.microsoftonline.com/common',
        redirectUri: 'http://localhost:4200'
    },
    system: {
      // Calling acquireTokenSilent ONLY checks the accessToken expiration, but the backend uses the idToken.
      // accessToken has a random 60-90 minute expiration, idToken always has a 60 minute expiration.
      // Setting tokenRenewalOffsetSeconds ensures that the idToken is refreshed before it expires.
      tokenRenewalOffsetSeconds: 35 * 60,
    },
}
@Injectable({
    providedIn: 'root'
})

export class AppService {
    msalInstance: PublicClientApplication; 
    token$ = new BehaviorSubject<string | null>(null);
    msalScopes = ['profile'];

    constructor() {
        this.msalInstance =  new PublicClientApplication(msalConfig);

    //     interval(30 * 60 * 1000)
    //   .pipe(tap(() => this.acquireToken()))
    //   .subscribe();
    }

    async login() {
        console.debug('AuthenticationService.msalLogin()');
        await this.msalInstance.loginRedirect({scopes: this.msalScopes});
    }

    logout() {
        this.msalInstance.logoutRedirect();
    }

    getAccount(): AccountInfo | null {
        let account =  this.msalInstance.getActiveAccount();
        if (!!account) {
            return account;
        }
        const allAccounts = this.msalInstance.getAllAccounts();
        if (allAccounts.length > 0) {
            account = allAccounts[0];
        }
        return account;
    }

    isAuthenticated() {
        return !!this.getAccount();
    }

    async acquireToken() {
        let account = this.getAccount();
        if (!account) {
            this.login();
            return;
        }
        const request:SilentRequest = {
            scopes: this.msalScopes,
            account: account
        }
        try {
            const res = await this.msalInstance.acquireTokenSilent(request);
            this.token$.next(res.idToken);
        }
        catch (err) {
            throw err;
        }
        
    }

    async initialize() {
        //First method after loading an app, needs to be called with ProvideAppInitializer(see appConfig.ts)
        const result = await this.msalInstance.initialize();
        console.log('hi************',result)
        try {
            const response = await this.msalInstance.handleRedirectPromise(); // account and idToken can be extracted from cache
            console.log('helo********',result)
            if (response) {
                this.msalInstance.setActiveAccount(response.account);
                this.token$.next(response.idToken);
            }
            else {
                this.acquireToken();
            }
        }
        catch (err) {
            if (err instanceof BrowserAuthError) {
                alert(err);
            }
            console.log('hello')
            throw err;
        }
    }
}
