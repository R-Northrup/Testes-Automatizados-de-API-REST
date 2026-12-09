export function gerarToken() {
    return cy.request({
        method: 'POST',
        url: 'login',
        body: {
            email: 'admin@biblioteca.com',
            password: 'admin123'
        }
    }).then((response) => {
        expect(response.status).to.equal(200)
        return response.body.token
    })
}
