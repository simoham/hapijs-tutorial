'use strict';

const Path = require('path');
const Hapi = require('@hapi/hapi');
const Hoek = require('@hapi/hoek');

const os   = require('os')

const init = async () => {

    const server = Hapi.server({
        port: 3000,
        host: '0.0.0.0'
    });

    await server.register(require('@hapi/vision'));

    server.views({
        engines: {
            html: require('handlebars')
        },
        relativeTo: __dirname,
        path: './templates',
        layoutPath: './templates/layout',
        helpersPath: './templates/helpers'
    });

    server.route({
        method: 'GET',
        path: '/ifconfig',
        handler: (request, h) => {
		return os.networkInterfaces()
        }
    });

   server.route({
        method: 'GET',
        path: '/cpus',
        handler: (request, h) => {
                return {cpus:os.cpus(), ostype:os.type()}
        }
    });


    server.route({
        method: 'GET',
        path: '/hello/{name}',
        handler: (request, h) => {
                return {name:request.params.name}
        }
    });

    server.route({
        method: 'GET',
        path: '/view/cpus',
        handler: function (request, h) {
            return h.view('index', {cpus:os.cpus(), ostype:os.type(), ifconfig:os.networkInterfaces()});
        }
    });

    server.ext('onRequest', function (request, h) {
        
        // loggin or databasing init
        // check if request.url !== "/login" && not_auth(request) { h.redirect('/login')}

        console.log("On Request Intercepted")

        return h.continue;
    });


    await server.start();
    console.log('Server running on %s', server.info.uri);
};

process.on('unhandledRejection', (err) => {

    console.log(err);
    process.exit(1);
});

init();
